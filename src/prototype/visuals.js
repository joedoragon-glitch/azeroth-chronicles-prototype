/* Small, deterministic canvas drawings. Appearance only: no campaign state changes. */
(function (root) {
  'use strict';
  const R = typeof PrototypeRules !== 'undefined' ? PrototypeRules : require('./rules.js');
  const Highlands =
    typeof PrototypeHighlands !== 'undefined' ? PrototypeHighlands : require('./highlands.js');
  const GreenwoodLandscape =
    typeof PrototypeGreenwoodLandscape !== 'undefined'
      ? PrototypeGreenwoodLandscape
      : require('./greenwood-landscape.js');
  const GreenwoodInteriors =
    typeof PrototypeGreenwoodInteriors !== 'undefined'
      ? PrototypeGreenwoodInteriors
      : require('./greenwood-interiors.js');
  const DarkCrownLandscape = root.PrototypeDarkCrownLandscape ||
    (typeof require === 'function' ? require('./dark-crown-landscape.js') : null);
  // Regional Canvas painters shared by live draws and prepared textures.
  const art_hues = (() => {
    return [
     ['#b3a788','#83775c','#dfc894','#514533','#875a3a','#70462e','#e5b96d','#405d44','#9c9276','#73694f'],
     ['#95a99a','#607b71','#c6cfad','#30473f','#51746b','#445d55','#d7b976','#41655d','#869c88','#526a61'],
     ['#b5ae91','#838574','#d6c7a1','#49483c','#965e47','#764e3b','#d6a47a','#604760','#a19c82','#737565'],
     ['#ab907a','#71574b','#c7ae8d','#463832','#914c32','#653a2c','#e6ad6b','#944b30','#9d8169','#614a40'],
     ['#93909e','#615e73','#c3b6aa','#373444','#614560','#48344c','#cda65f','#574066','#837f90','#514d62']
    ]
  })();
  const art_insignia = (() => {
    const exports={}
    const profile=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(c.getTransform?.()?.a<0?-s:s,s);drawDarkLordProfile(c,true);c.restore()}
    exports.profile=profile
    exports.shield=(c,f,h,s=1)=>{
     const v=(x,y)=>f(x*s,h+y*s)
     c.beginPath();for(let p of [v(-13,12),v(13,12),v(12,-7),v(0,-16),v(-12,-7)])c.lineTo(...p)
     c.closePath();c.fillStyle='#563f63';c.fill();c.lineWidth=1.3;c.strokeStyle='#d4b583';c.stroke()
     profile(c,...v(0,0),s*1.03)
    }
    exports.flag=(c,x,y,s=1)=>{
     c.save();c.translate(x,y);c.scale(s,s)
     c.fillStyle='#412f29';c.fillRect(-1.5,-32,3,34);c.fillStyle='#deba72';c.fillRect(-2,-34,4,4)
     c.beginPath();c.moveTo(1,-30);c.bezierCurveTo(13,-34,18,-25,32,-29);c.lineTo(32,-7);c.bezierCurveTo(17,-3,13,-12,1,-8);c.closePath()
     c.fillStyle='#604969';c.fill();c.strokeStyle='#33283b';c.lineWidth=1.2;c.stroke()
     profile(c,16,-17,1.05);c.restore()
    }
    
    return exports
  })();
  const art_vault = (() => {
    // Same projected axes as the adjacent curtain walls. Draw back pier, soffit, facing, near pier.
    return (c,p,k,o)=>{
     const [stone,shade,cap,grout,band,low,gold]=art_hues[k]
     const r=o.half||72,b=22,R=r-b+1,axis=o.flip?-1:1
     c.save();c.translate(p.x,p.y);c.lineJoin='round'
     const q=(x,y,h)=>[axis*.76*(x-y),.27*(x+y)-h]
     function poly(col,v,s=grout,w=.85){c.beginPath();v.forEach(a=>c.lineTo(...a));c.closePath();c.fillStyle=col;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
     const face=(f,a,z,d,h,col,s)=>poly(col,[f(a,z),f(a+d,z),f(a+d,z+h),f(a,z+h)],s)
     function slab(x,y,X,Y,z,h,col=stone,l=shade,top=cap){
     face((v,t)=>q(v,Y,t),x,z,X-x,h,col);face((v,t)=>q(X,v,t),y,z,Y-y,h,l)
     poly(top,[q(x,y,z+h),q(X,y,z+h),q(X,Y,z+h),q(x,Y,z+h)])}
     function pier(y){
     slab(-26,y-b-2,26,y+b+2,0,7,shade,low);slab(-24,y-b,24,y+b,4,99)
     for(const [i,f] of [(v,t)=>q(v,y+b,t),(v,t)=>q(24,v+y,t)].entries()){
     for(let j=0;j<12;j++)for(let a=-b;a<b;){let d=Math.min(b-a,j%2&&a===-b?12:23)
     face(f,a,j*8,d,8,i?shade:stone,'#35343877');face(f,a,j*8+7,d,.8,'#ebdcb450',null);a+=d}
     for(let a of [-15,15])face(f,a-1.8,25,3.6,14,'#2e2a2a')
     if(i===1)art_insignia.shield(c,f,69,1.25)}
     slab(-26,y-b-2,26,y+b+2,95,6,band,low)
     slab(-28,y-b-4,28,y+b+4,101,4)
     for(let a of [-25,11])for(let v of [-24,10])slab(a,y+v,a+14,y+v+14,105,12)
     }
     pier(-r)
     const arc=(x,j,d=0)=>q(x,(R+d)*Math.cos(j*Math.PI/16),49+(25+d)*Math.sin(j*Math.PI/16))
     for(let j=0;j<16;j++)poly(j%2?low:shade,[arc(-17,j),arc(18,j),arc(18,j+1),arc(-17,j+1)])
     const front=(v,z)=>q(18,v,z)
     poly(stone,[front(-R,49),front(-R,89),front(R,89),front(R,49),...Array.from({length:17},(_,i)=>arc(18,i))])
     for(let j=0;j<16;j++)poly(j%2?cap:stone,[arc(18,j),arc(18,j,8),arc(18,j+1,8),arc(18,j+1)])
     slab(-17,-r,18,R,86,6,band,low)
     for(let i=0;i<5;i++){let y=(i-2)*R*.4;slab(5,y-6,18,y+6,92,8)}
     pier(r);c.restore()
    }
  })();
  const art_cast = (() => {
    const ranges=[
     ['#b3a788','#83775c','#dfc894','#514533','#875a3a','#70462e','#e5b96d','#405d44','#9c9276','#73694f'],
     ['#95a99a','#607b71','#c6cfad','#30473f','#51746b','#445d55','#d7b976','#41655d','#869c88','#526a61'],
     ['#b5ae91','#838574','#d6c7a1','#49483c','#965e47','#764e3b','#d6a47a','#604760','#a19c82','#737565'],
     ['#ab907a','#71574b','#c7ae8d','#463832','#914c32','#653a2c','#e6ad6b','#944b30','#9d8169','#614a40'],
     ['#93909e','#615e73','#c3b6aa','#373444','#614560','#48344c','#cda65f','#574066','#837f90','#514d62']
    ]
    return (c,p,k,o)=>{
     const [stone,shade,cap,grout,brick,red,trim,flag,mid,low]=ranges[k],ink='#252528'
     c.save();c.translate(p.x,p.y);c.lineJoin='round'
     const scale=o.scale||1;c.scale((o.flip?-1:1)*scale,scale)
      const pt=(x,y,h)=>[(x-y)*.76,(x+y)*.27-h]
     function poly(fill,V,line=grout,w=.85){
     c.beginPath();V.forEach(v=>c.lineTo(...v));c.closePath();c.fillStyle=fill;c.fill()
     if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
     }
     function box(x,y,X,Y,l,h,f=stone,s=shade,t=cap,line=grout){
     const A=(a,b)=>pt(a,b,h),B=(a,b)=>pt(a,b,l)
     if(l<h){
     poly(f,[B(x,Y),B(X,Y),A(X,Y),A(x,Y)],line)
     poly(s,[B(X,Y),B(X,y),A(X,y),A(X,Y)],line)}
     poly(t,[A(x,y),A(X,y),A(X,Y),A(x,Y)],line)
     }
     function face(u,v,h,w,k,f,s=null){poly(f,[u(v,h),u(v+w,h),u(v+w,h+k),u(v,h+k)],s)}
     function course(u,half,h,lit){
     let b=0,j=0
     while(b<h){
     let bond=false,step=Math.min(bond?6:8,h-b)
     if(bond){
     face(u,-half,b,2*half,step,lit?brick:red)
     for(let t=0;t<step;t+=2.3)face(u,-half,b+t,2*half,.66,lit?trim:'#af7b5a')
     }else{
     for(let a=-half;a<half;){
     let w=Math.min(half-a,j%2===0&&a===-half?12:24)
     face(u,a,b,w,step,lit?[stone,stone,mid][j%3]:[shade,shade,low][j%3])
     face(u,a,b,w,.65,'#3a382f91');face(u,a,b,.9,step,'#3a382f88');face(u,a,b+step-1,w,.7,cap+'88');a+=w}
     }b+=step;j++
     }
     }
     function arch(u,at,z,r,ring,base,blind){
     const arc=(a,i)=>u(at+Math.cos(i*Math.PI/12)*a,z+Math.sin(i*Math.PI/12)*a)
     if(blind)poly(blind===2?'#6f6c58':'#292d28',[u(at+r,base),...Array.from({length:13},(_,i)=>arc(r,i)),u(at-r,base)],ink)
     for(let i=0;i<12;i++)poly(i%2?cap:stone,[arc(r,i),arc(r+ring,i),arc(r+ring,i+1),arc(r,i+1)],grout,.65)
     for(let j of [-1,1])face(u,at+(j===1?r:-r-ring),base,ring,z-base,cap,grout)
     }
     function tower(r,h){
     const a=(x,z)=>pt(x,r,z),b=(x,z)=>pt(r,-x,z)
     box(-r-3,-r-3,r+3,r+3,0,7,shade,low,cap)
     course(a,r,h,true);course(b,r,h,false)
     for(let u of [a,b]){
     face(u,-r,0,2*r,9,low)
     for(let x of [-.5,.5]){face(u,x*r-2,31,4,15,ink);face(u,x*r-5,39,10,2,ink)}
     for(let x of [-22,0,22])poly(red,[u(x-4,h-16),u(x+4,h-5),u(x+4,h),u(x-4,h)])
     }
     box(-r-4,-r-4,r+4,r+4,h-4,h+3,mid,low,cap)
     box(-r-3,-r-3,r+3,r+3,h+3,h+22,'#283232','#222329',low)
     for(let x of [-r-3,-3,r-3]){
     box(x,r-3,x+6,r+3,h+3,h+22,stone,shade)
     box(r-3,x,r+3,x+6,h+3,h+22,stone,shade)
     }
     box(-r-5,-r-5,r+5,r+5,h+21,h+25,brick,red,trim)
     }
     function roof(r,h){
     let s=r+10,a=h+16
     for(let [x,y] of [[-r,r],[r,r],[r,-r],[-r,-r]]){let [l,b]=pt(x,y,h);poly(brick,[[l-2.4,b],[l+2.4,b],[l+2.4,b-20],[l-2.4,b-20]])}
     let A=pt(-s,s,a),B=pt(s,s,a),D=pt(s,-s,a),T=pt(0,0,a+(k===1?21:36))
     poly(flag,[A,B,T]);poly(k===4?'#38293d':low,[B,D,T])
     for(let n of [.26,.52,.78]){let q=v=>v.map((x,i)=>x*n+T[i]*(1-n))
     let [x,y]=q(B);poly(k===1?cap:trim,[q(A),[x,y],q(D),[x,y+1.3]],null)}
     poly(trim,[A,B,D,[D[0],D[1]+3],[B[0],B[1]+3],[A[0],A[1]+3]])
     }
     if(o.gate){c.restore();return art_vault(c,p,k,o)}
     else if(o.tower){tower(31,102);if(o.roof)roof(28,111)}
     else {
     let r=o.length/2+.6,H=o.h||48,D=o.d||15
     const u=(a,z)=>pt(a,D,z)
     course(u,r,H,!o.flip)
     face(u,-r,0,2*r,5,low);face(u,-r,5,2*r,1.4,cap)
     box(-r,-D,r,D,H-1,H+3,shade,low,mid)
     box(-r,D-9,r,D,H+3,H+10)
     if(o.quay){
     for(let a of [-r+6,r-6]){box(a-6,-D-2,a+6,D+2,0,H+13,mid,low);box(a-8,-D-4,a+8,D+4,H+13,H+16,brick,red,cap)}
     box(-r,-D,r,-D+4,H+4,H+8,brick,red,cap);box(-r,D-9,r,D,H+10,H+13,shade,low,trim)
     c.restore();return
     }
     let count=o.roost?1:Math.max(2,Math.round(r/13)),step=r*2/count
     for(let j=0;j<count;j++){
     let a=-r+(j+.18)*step,b=a+.58*step
     box(a,D-10,b,D,H+10,H+20,stone,shade,cap)
     if(k===4)box(a-1,D-11,b+1,D+1,H+20,H+22,brick,red,trim)
     }
     if(o.end){
     poly(low,[pt(r,D,0),pt(r,-D,0),pt(r,-D,H),pt(r,D,H)])
     for(let a of [-r+6,r-6]){box(a-6,-D-1,a+6,D+4,0,H+5,mid,low);box(a-7,-D-2,a+7,D+5,H+5,H+9,brick,red,cap)}
     }
     if(o.recess){
     arch(u,0,H-15,10,3,H-32,2)
     for(let j=0;j<3;j++)face(u,-9,H-32+j*6,18,5,shade)
     face(u,-1.5,H-29,3,11,ink)
     }
     }
     c.restore()
    }
  })();
  const art_ridgearms = (() => {
    // All dimensions in world units except height, projected in the same axes as terrain.
    return function(c,e,p){
     c.save(); c.translate(p.x,p.y); c.lineJoin='round'
     const stone='#969985',shade='#626e64',cap='#b8b59a',grout='#384239',brick='#875039',red='#624138',ink='#252c29'
     const pt=(x,y,h)=>[(x-y)*.76,(x+y)*.27-h]
     function poly(fill,V,line=grout,w=.85){
     c.beginPath();V.forEach(v=>c.lineTo(...v));c.closePath();c.fillStyle=fill;c.fill()
     if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
     }
     function box(x,y,X,Y,l,h,f=stone,s=shade,t=cap,line=grout){
     const A=(a,b)=>pt(a,b,h),B=(a,b)=>pt(a,b,l)
     if(l<h){
     poly(f,[B(x,Y),B(X,Y),A(X,Y),A(x,Y)],line)
     poly(s,[B(X,Y),B(X,y),A(X,y),A(X,Y)],line)}
     poly(t,[A(x,y),A(X,y),A(X,Y),A(x,Y)],line)
     }
     function face(u,v,h,w,k,f,s=null){poly(f,[u(v,h),u(v+w,h),u(v+w,h+k),u(v,h+k)],s)}
     const copper='#b77a4c',gilt='#d1aa6e',beam='#745337',plum='#59455a'
     function stroke(color,w,...coords){c.beginPath();for(let a of coords)c.lineTo(...a);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
     function course(u,r,h,light){
     let base=0
     for(let j=0;base<h;j++){
     let height=Math.min(h-base,[10,7,8,10,8,7,9][j%7])
     for(let a=-r,l=0;a<r;l++){
     let w=Math.min(r-a,l===0&&j%2?11:[24,21,29,19][(l+j)%4]);if(r-a-w<8)w=r-a
     const col=(light?['#939680','#a1a28b','#898e80','#989887']:['#646f66','#6e776b','#5a665f','#747c70'])[(j*3+l+Math.round(e.x))%4]
     face(u,a,base,w,height,col)
     face(u,a,base,w,.85,'#333b33a0');face(u,a,base,.82,height,'#333b3380')
     face(u,a+1,base+height-1,w-1,.7,'#ece0ba65')
     if((j+l)%4===0)stroke('#444b4044',.75,u(a+3,base+3),u(a+w*.62,base+4))
     a+=w
     }
     base+=height
     }
     }
     function roof(r,h){
     const a=pt(-r,r,h),b=pt(r,r,h),d=pt(r,-r,h),t=pt(0,0,h+r*.97)
     poly('#46534e',[a,b,t]);poly('#313f40',[b,d,t])
     for(let j=1;j<6;j++){
     const row=p=>p.map((x,i)=>t[i]+(x-t[i])*j/6)
     stroke('#202e2d',1.5,row(a),row(b),row(d))
     stroke('#808875',.7,...[a,b,d].map(q=>row(q).map((v,i)=>v-i)))
     }
     stroke(copper,1.5,a,t,d);stroke('#a76b48',1.75,b,t)
     stroke(ink,5,a,b,d);stroke(gilt,1.8,a,b,d)
     poly(copper,[[0,t[1]-8],[4,t[1]+1],[0,t[1]+4],[-4,t[1]+1]])
     }
     function tower(r,h){
     const u=(a,z)=>pt(a,r,z),v=(a,z)=>pt(r,-a,z)
     box(-r-4,-r-4,r+4,r+4,0,9,'#757966','#525c56','#b0aa8c')
     course(u,r,h,true);course(v,r,h,false)
     for(let f of [u,v]){
     face(f,-r,0,2*r,8,f===u?"#707666":"#505b50");face(f,-r,8,2*r,1,cap)
     for(let x of [-r,r-7])face(f,x,9,7,h-9,'#d4cfac40')
     for(let z of [23,48]){
     face(f,-2,z,4,13,ink)
     face(f,-2,z+5,8,2.4,ink)
     face(f,2,z,.9,12,cap)
     }
     for(let x of [-22,0,22])poly(beam,[f(x-4,h-12),f(x+4,h-4),f(x+4,h),f(x-4,h)])
     }
     let b=r+5
     box(-b,-b,b,b,h-3,h+2,beam,'#49392c',copper)
     box(-b,-b,b,b,h+2,h+6,stone,shade,cap)
     if(e.x===3140&&[1285,1445].includes(e.y)){
     box(-b+4,-b+4,b-4,b-4,h+6,h+6,stone,shade,'#565848')
     for(let j of [-1,0,1])for(let i of [-1,0,1]){
     if(i===0&&j===0)continue
     let x=i*(b-8),y=j*(b-8)
     box(x-8,y-8,x+8,y+8,h+6,h+17)
     box(x-9,y-9,x+9,y+9,h+17,h+19,brick,red,cap)
     }
     return
     }
     box(-b,-b,b,b,h+6,h+24,'#2e3531','#202c29',shade)
     for(let j of [-b,0,b-5]){
     box(j,b-6,j+5,b,h+6,h+25,'#9e7953',beam)
     box(b-6,j,b,j+5,h+6,h+25,beam,'#574536')
     }
     for(let f of [(a,z)=>pt(a,b,z),(a,z)=>pt(b,-a,z)]){
     face(f,-b,h+8,b*2,2,beam);face(f,-b,h+12,b*2,1.4,copper)
     }
     roof(b+3,h+25)
     }
     if(e.gate){c.restore();return art_vault(c,p,2,{half:80})}
     else if(e.tower)tower(30,e.x===3140&&[1285,1445].includes(e.y)?100:97)
     else if(e.span){
     const along=e.span[0]!==0,r=Math.hypot(...e.span)*.5+.45
     const b=along?(a,t,A,T,...args)=>box(a,t,A,T,...args):(a,t,A,T,...args)=>box(t,a,T,A,...args)
     const u=along?(v,z)=>pt(v,19,z):(v,z)=>pt(19,v,z)
     course(u,r,50,along)
     face(u,-r,0,2*r,6,along?'#747968':'#505c56')
     face(u,-r,6,r*2,1,cap)
     b(-r,-19,r,19,49,53,stone,shade,'#878778')
     const outside=(along?e.y===1570:e.x===3140)?1:-1
     const q=outside*14
     b(-r,q-5,r,q+5,53,60)
     for(let j of [-.5,.5])b(j*r-8,q-5,j*r+8,q+5,60,71,along?stone:shade,shade,cap)
     let i=Math.floor((along?e.x-2580:e.y-930)/(r*2-.9))
     if(outside===1&&i%2===0){
     face(u,-2,28,4,12,ink);face(u,-3,33,9,2,ink)
     }else if(outside<0){
     if(i%2===1)
     for(let j of [-1,1]){
     stroke(ink,6,u(j*18,43),u(j*10,24))
     stroke(beam,4,u(j*18,43),u(j*10,24))
     }
     face(u,-r,43,2*r,5,beam,ink);face(u,-r,47,2*r,1,'#bd9061')
     }
     }
     c.restore()
    }
  })();
  const art_ridgekeep = (() => {
    const exports={}
    const ink='#30342b',wood='#8a6342',dark='#574536',gold='#d2af6e',light='#b68b5c',slate='#626d66',stone='#92957f',cream='#d3c9a4'
    function pen(c){
     c.lineJoin='round';c.lineCap='round'
     function poly(a,f,s=ink,w=1.2){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
     const line=(a,s=ink,w=1)=>poly(a,null,s,w),box=(x,y,w,h,f,s=ink)=>poly([x,y,x+w,y,x+w,y+h,x,y+h],f,s)
     function dot(x,y,w,h,f,s=null){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1;c.stroke()}}
     return {poly,line,box,dot}
    }
    function rng(i){return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
    function ledge(c,x,y,w,h,moss=true){
     let {poly,line}=pen(c)
     for(let j=0;j<3;j++){
     let b=y-j*h*.29,d=w*(1-j*.18),a=x-d*.5+j*w*.04
     poly([a,b-3,a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.91,b+1,a+d*.22,b+3],['#55594d','#717667','#858977'][j],'#363c33',.9)
     poly([a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.6,b-h*.16,a+d*.08,b-h*.22],j===2&&moss?'#909451':'#aba995',null)
     line([a+d*.6,b-h*.16,a+d*.52,b+1],'#464c40',.85)
     }
    }
    exports.draw=(c,e,p)=>{
     let s=e.structure,id=e.id||''
     let house=s==='highland-stone-house',press=s==='mint-workbench',wall=s==='stonewall'||s==='highland-wall',gate=['entrance','lookout','supply-entrance'].includes(id)
     if(!(house||press||wall||gate))return false
     c.save();c.translate(p.x,p.y)
     let {poly,line,box,dot}=pen(c);if(gate)c.translate(0,9)
     function courses(x,y,w,n){
     for(let j=0;j<n;j++)for(let a=0;a<w;){let b=Math.min(w-a,a===0&&j%2?9:17)
     box(x+a,y-(j+1)*8,b,8,['#888c79','#a0a18b','#929783'][(a+j*2)%3],'#4b5045')
     line([x+a+1,y-(j+1)*8+1,x+a+b-1,y-(j+1)*8+1],'#c6c2a0',.8);a+=b}
     }
     function roof(y,w){
     poly([-w,y,-w+21,y-23,w-19,y-23,w,y],slate)
     for(let j=0;j<4;j++){let a=w-j*5.25
     line([-a,y-j*5.75,a,y-j*5.75],'#404a43',1.3)
     line([-a+2,y-j*5.75-1.3,a-2,y-j*5.75-1.3],'#959880',.9)
     for(let i=-a+10+j%2*6;i<a-6;i+=13)line([i,y-j*5.75,i*.93,y-j*5.75-5],'#454d43',.75)}
     line([-w+21,y-23,w-19,y-23],light,2.5)
     box(-w,y,w*2,3,wood)
     }
     function post(x,y,h){box(x,y,6,h,wood);line([x+1,y+2,x+1,y+h-2],light,1.2)}
     function seal(x,y){
     poly([x-10,y,x+10,y,x+9,y+20,x,y+25,x-9,y+20],'#604c61')
     poly([x-6,y+7,x-3,y+10,x,y+5,x+3,y+10,x+6,y+7,x+4,y+15,x-4,y+15],gold,null)}
     if(house||press){
     dot(3,3,63,12,'#272b2466')
     poly([37,-44,51,-51,51,-7,37,2],dark)
     courses(-40,3,80,2)
     if(house){
     let flip=+id.slice(-1)%2
     if(flip)c.scale(-1,1)
     for(let j=0;j<6;j++){box(-40,-49+j*6,80,6,j%2?'#916b48':'#a47c54',dark);line([-40,-44+j*6,40,-44+j*6],'#d6bd88',.85)}
     box(-12,-35,21,29,dark);box(-9,-33,15,27,wood);dot(3,-19,1.6,1.6,gold)
     for(let x of [-33,17]){box(x,-33,14,15,'#596e62');line([x+7,-33,x+7,-18],cream);line([x,-26,x+14,-26],cream)}
     roof(-45,51);courses(20,-49,17,4);box(18,-83,21,4,slate)
     box(-44,-9,88,6,wood);for(let x of [-42,-17,12,37])post(x,-38,30)
     for(let x of [-42,16]){box(x,-20,26,3,light);for(let j=1;j<4;j++)line([x+j*6,-17,x+j*6,-9],dark,2)}
     for(let j=0;j<3;j++)box(-13-j,-7+j*4,25+j*2,4,light)
     poly([-52,-34,-39,-45,39,-45,52,-34],'#7c816e');box(-52,-34,104,3,wood)
     }else{
     box(-40,-55,80,43,'#484035')
     for(let x of [-43,37])post(x,-56,52)
     roof(-55,53);seal(-28,-53)
     box(-30,-17,60,8,wood)
     for(let x of [-14,10])post(x,-43,26)
     box(-18,-44,37,5,light)
     for(let j=0;j<6;j++)line([-3,-50+j*4,4,-52+j*4],cream,2.7)
     box(-7,-27,15,5,slate);line([-21,-52,21,-52],ink,3)
     for(let x of [-21,21])dot(x,-52,4,4,stone,ink)
     for(let i=0;i<5;i++)dot(24,-18-i*2,5,2,'#d2cdb3',dark)
     }
     }else if(wall){
     if(id.includes('wolf')){dot(0,1,32,6,'#20241e66');ledge(c,0,0,62,28)}
     else if(e.tower){
     courses(-22,3,44,9);poly([22,3,33,-5,33,-77,22,-69],slate)
     poly([-22,-69,22,-69,33,-77,-11,-77],cream)
     for(let x of [-20,-4,12])box(x,-77,9,9,stone)
     box(-3,-54,6,15,ink);seal(0,-34)
     }else{
     let [a,b]=e.span||(+id.slice(-1)%2?[53,0]:[0,53]),w=Math.abs(a-b)*.76+3,n=e.hearth?4:e.span?6:4
     c.transform(1,(a+b)/(a-b)*.27/.76,0,1,0,0)
     let x=-w/2,y=-8*n;box(x,0,w,6,"#262a2399",null)
     courses(x,0,w,n);poly([x,y,x+9,y-7,x+w+9,y-7,x+w,y],cream);poly([x+w,y,x+w+9,y-7,x+w+9,-7,x+w,0],slate)
     for(let j=1;j<w-8;j+=w/2){box(x+j,y-8,11,9,stone);poly([x+j,y-8,x+j+8,y-14,x+j+19,y-14,x+j+11,y-8],cream)}
     }
     }else if(gate){
     let mine=id==='entrance',keep=id==='lookout'
     dot(3,1,61,8,"#28292370");if(mine){for(let j=-2;j<=2;j++)ledge(c,j*36,-4,64,74-13*Math.abs(j),true)}
     else{
     courses(-52,0,104,keep?11:9)
     let y=keep?-88:-72
     poly([52,0,66,-9,66,y-9,52,y],slate);poly([-52,y,-38,y-9,66,y-9,52,y],cream)
    
     for(let t of [-79]){
     box(-52,t,104,4,'#6c6450',dark);line([-52,t+2,52,t+2],'#e1ad7e',.8)
     poly([52,t,66,t-9,66,t-5,52,t+4],'#704a38',dark)
     }
     for(let x=-50;x<51;x+=22){box(x,y-10,12,10,stone);poly([x,y-10,x+7,y-15,x+19,y-15,x+12,y-10],cream);poly([x+12,y-10,x+19,y-15,x+19,y-5,x+12,y],slate)}
    
     if(keep){for(let x of [-32,26])post(x,-126,38);roof(-124,43)
     box(-18,-96,36,7,dark)
     poly([-15,-96,-19,-107,-11,-104,-7,-118,0,-110,6,-120,9,-106,16,-111,13,-96],'#cf7c39',dark)
     poly([-8,-96,-9,-103,-3,-101,1,-111,7,-96],gold,null)
     }else seal(0,-85)
     }
     poly([-28,0,-28,-37,-16,-52,16,-52,28,-37,28,0],'#222a25')
     for(let a of [-1,1]){post(a*31-3,-54,54);line([a*29,-30,a*9,-51],wood,6);box(a*40-4,-37,8,12,gold);box(a*40-6,-40,12,4,dark)}
     box(-39,-57,78,7,light)
     if(mine){roof(-59,48);for(let i=0;i<6;i++)box(-20-i,-12+i*5,40+2*i,3,wood);for(let j of [-1,1])line([j*12,-12,j*18,18],stone,3)}
    
     else {
     const at=(i,r)=>[r*Math.cos(i*Math.PI/14),-32-r*Math.sin(i*Math.PI/14)]
     for(let j=0;j<14;j++)poly([...at(j,26),...at(j+1,26),...at(j+1,35),...at(j,35)],j%2?cream:stone)
     for(let x of [-35,26])for(let j=0;j<4;j++)box(x,-32+j*8,9,8,stone)
     box(-31,-3,62,5,stone)
     }
     }
     c.restore();return true
    }
    
    return exports
  })();
  const art_mount = (() => {
    const exports={}
    const stone=art_cast
    exports.draw=(c,e,p,k)=>{
     let s=e.structure,id=e.id||'',o=e.province
     if(k===2&&e.mini==='field-ridge'&&(e.tower||e.span||e.gate)){art_ridgearms(c,e,p);return true}
     if(e.roostWall){
     let edges=e.roostEdges
     if((edges.some(n=>Math.abs(n)===1)&&edges.some(n=>Math.abs(n)===2)&&e.x!==2450)||(e.y===1350&&(e.x===2100||e.x===2250)))o={tower:true,scale:.97,roof:true}
     else{for(let n of edges){let flip=Math.abs(n)===2,delta=Math.sign(n)*12.5
     stone(c,{x:p.x+.76*delta*(flip?-1:1),y:p.y+.27*delta},k,{length:25,flip,h:54,d:18,roost:true})}return true}
     }
     if(!o&&id==='mini-field-mire')o={gate:true,scale:1.04}
     if(!o&&id==='mini-field-warlord'){p={x:p.x+11.4,y:p.y-4.05};o={gate:true,scale:1.03,piers:true}}
     if(!o&&id==='lookout'){art_ridgekeep.draw(c,e,p);return true}
     if(!o&&s==='stonewall'&&!/wolf-packhold|stalker-cinder|ashbeast-roost/.test(id)){
     const a=e.greenwoodWall
     let length=a?Math.hypot(a.a.x-a.b.x,a.a.y-a.b.y):e.span?Math.hypot(...e.span):(e.len||62)/.76
     let flip=a?a.a.x===a.b.x:e.span?!e.span[0]:e.axis===-1
     o={length,flip,h:[36,25,31,38,39][k],recess:length>98,end:!a&&!e.span&&!e.linked,d:13,quay:k===1,flat:k===4&&id.includes('barracks')}
     }
     if(!o&&['highland-wall','crown-wall','frontier-palisade'].includes(s))o={tower:true,scale:k===4?.58:.55,roof:true}
     if(!o)return false
     stone(c,p,k,o);return true
    }
    
    return exports
  })();
  const art_heraldstone = (() => {
    const art=art_cast
    return (c,e,p,k)=>{
     if(k===0||e.roostWall)return false
     if(e.id==='mini-field-warlord'){art(c,{x:p.x+11.4,y:p.y-4},3,{gate:true,piers:true});return true}
     if(e.structure!=='stonewall'&&e.structure!=='crown-wall')return false
     if(/ashbeast-roost|stalker-cinder/.test(e.id))return false
     const watch=k===3&&[0,4,8,13].some(n=>e.id==='mini-wall-field-warlord-'+n)
     const toll=k===4&&[0,5].some(n=>e.id==='stronghold-crown-toll-redoubt-wall-'+n)
     const port=e.id==='stronghold-lantern-wraith-hold-quay-0'
     if(watch||toll||port){
     art(c,p,k,{tower:true,roof:true,scale:port?.55:watch?.69:.65})
     }else art(c,p,k,{length:(e.len||62)/.76,flip:e.axis===-1,h:k===1?22:k===4?40:36,d:14,end:!e.linked,quay:k===1,flat:true})
     return true
    }
  })();
  const art_timber = (() => {
    return (c,p,k,tent=false,guardroom=false)=>{
     c.save();c.translate(p.x,p.y);c.lineJoin='round';c.lineCap='round'
     // Match the Frontier workshops' timber and patched roofs at the river post.
     const edge = guardroom ? '#25332c' : '#33292a',
       oak = guardroom ? '#78604e' : '#926445',
       sun = guardroom ? '#ab916e' : '#c39360',
       dark = guardroom ? '#574b3d' : '#654534',
       iron = guardroom ? '#465247' : '#514c49',
       clay = guardroom ? '#68594e' : k === 4 ? '#595269' : k === 3 ? '#904d35' : '#716943',
       lit = guardroom ? '#897364' : k === 4 ? '#807893' : k === 3 ? '#be7850' : '#ada36a';
     function fill(col,...pts){c.beginPath();pts.forEach(v=>c.lineTo(...v));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
     function line(col,w,...pts){c.beginPath();pts.forEach(v=>c.lineTo(...v));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
     function beam(a,b,w=6,col=oak){line(edge,w+2,a,b);line(col,w,a,b);line(sun,1,[a[0]-1,a[1]-2],[b[0]-1,b[1]-2])}
     if(tent){
     c.scale(tent===2?1.06:.9,tent===2?1.06:.9)
     fill('#42332c77',[-73,5],[-15,-19],[75,-3],[19,21])
     for(let x of [-78,75]){beam([x,-4],[x,7],3);line('#e1c89b',1.7,[x,0],[x>0?13:-35,x>0?-73:-59])}
     fill(clay,[-34,-60],[13,-75],[61,-5],[6,13])
     for(let j=0;j<3;j++){
     let x=-34+j*15.7,y=-60-j*5
     fill(j===2?clay:lit,[x,y],[x+16,y-5],[x+59+j*2,7-j*6],[x+40+j*2,13-j*6])
     line('#e3c68a',1.4,[x+1,y],[x+41+j*2,11-j*6])}
     fill('#30292b',[-68,0],[-34,-60],[6,13])
     fill('#897350',[-61,0],[-34,-9],[-2,-3],[2,11])
     beam([-52,0],[-24,5],9,'#a4946f')
     for(let x of [-46,-30])line(dark,3,[x,-3+(x+46)*.17],[x-2,5+(x+46)*.17])
     fill(lit,[-72,2],[-39,-63],[-30,-58],[-55,5])
     fill(clay,[-34,-60],[-25,-59],[10,14],[-9,10])
     line('#ebd29a',3,[-55,3],[-34,-57],[-9,9]);beam([-37,-62],[14,-78],3)
     for(let x of [-57,-13])line(sun,3,[x,-7],[x+8,-6])
     }else{
     const pt=(a,b,z)=>[(a-b)*.76,(a+b)*.27-z]
     function slab(r,z,col){fill(col,pt(-r,-r,z),pt(r,-r,z),pt(r,r,z),pt(-r,r,z))}
     slab(42,0,'#2d252a55')
     for(let [a,b] of [[-37,-37],[-37,37],[37,-37],[37,37]]){
     beam(pt(a,b,2),pt(a,b,140),9,a===b?oak:dark)
     for(let h of [5,70,130])beam(pt(a,b,h),pt(a,b,h+3),10,iron)}
     for(let d of [1,-1]){
     const u=(a,h)=>d>0?pt(a,37,h):pt(37,a,h)
     beam(u(-37,16),u(37,72),5);beam(u(37,16),u(-37,72),5)
     beam(u(-39,72),u(39,72),8)
     }
     if(guardroom){
       slab(49,1,'#30262466')
       for(const d of [1,-1]){
         const u=(a,h)=>d>0?pt(a,38,h):pt(38,a,h)
         const block=(a,b,y,t,col)=>fill(col,u(a,y),u(b,y),u(b,t),u(a,t))
         const palette=d>0?['#8c7d68','#877964','#91816b','#847661']:['#6d705c','#656853','#74755f','#686c58']
         for(let i=0;i<8;i++)for(let j=-38-(i%2)*10;j<38;j+=20){
            let a=Math.max(-38,j),b=Math.min(38,j+20),h=i*9
            block(a,b,h,h+9,palette[(i * 3 + Math.floor((j + 48) / 10)) % 4])
            line('#cfc09840',1,u(a+1,h+8),u(b-1,h+8))
         }
         block(-40,40,0,6,'#4d5143');block(-40,40,65,72,palette[2])
         for(let a of [-29,29]){beam(u(a,58),u(a,74),6,dark);beam(u(a,61),d>0?pt(a,45,75):pt(45,a,75),4)}
         if(d>0){
           block(-19,19,0,39,dark)
           for(let j=-16;j<16;j+=8)block(j,j+8,1,38,oak)
           for(let h of [8,30])block(-16,16,h,h+3,iron)
           for(let s of [-1,1])for(let i=0;i<5;i++)block(s*17,s*24,i*8,i*8+8,'#a08d71')
           block(-25,25,40,47,'#a69277')
           line('#cbb47d',3,u(8,19),u(8,21))
         }else for(let a of [6,24]){block(a-3,a+3,31,52,'#25332c');line('#998766',1,u(a+3,31),u(a+3,52))}
       }
     }
     slab(44,78,sun)
     for(let a=-36;a<44;a+=11)line(dark,1,pt(a,-43,78),pt(a,43,78))
     for(let d of [-1,1]){
     const u=(a,h)=>d>0?pt(a,42,h):pt(42,a,h)
     let start=d>0?-42:-9
     for(let a=start;a<42;a+=10)fill(a%4?oak:dark,u(a,78),u(a+10,78),u(a+10,101),u(a,101))
     beam(u(start,102),u(42,102),4);beam(u(start,80),u(42,80),4)
     for(let a of [start,42])beam(u(a,78),u(a,140),6)
     beam(u(start,116),u(start+19,136),4);beam(u(42,116),u(23,136),4)
     }
     for(let a of [-39,-12])beam(pt(43,a,83),pt(81,a,0),5)
     for(let j=0;j<=9;j++)beam(pt(44+j*4,-39,78-8*j),pt(44+j*4,-12,78-8*j),3,sun)
     for(let d of [-1,1]){
     const v=(a,t)=>d>0?pt(a*t,55*t,171-36*t):pt(55*t,a*t,171-36*t)
     for(let j=5;j>0;j--){
     let t=j/5,b=t-.2
     fill(d>0?lit:clay,v(-55,t),v(55,t),v(55,b),v(-55,b))
     for(let a=-40+j%2*10;a<55;a+=22)line(guardroom?'#2c322c72':'#31263188',1,v(a,t),v(a*t/(b||1),b))}
     beam(v(55,1),v(55,0),3)
     }
     beam([0,-171],[0,-180],4,sun)
     }
     c.restore()
    }
  })();
  const art_detail = (() => {
    const exports={}
    const ink='#2c3029',top='#c8c4a6',wood='#956e49',leather='#674a35',gold='#d5ad68'
    function pen(c){
     c.lineCap=c.lineJoin='round'
     function P(f,a,s=ink,w=1){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
     const L=(s,w,...a)=>P(null,a,s,w), B=(x,y,w,h,f,s=ink)=>P(f,[x,y,x+w,y,x+w,y+h,x,y+h],s)
     function E(x,y,w,h,f,s=ink){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=.85;c.stroke()}}
     return {P,L,B,E}
    }
    exports.pilot=(c,x,y)=>{
     c.save();c.translate(x,y);let {P,L,B,E}=pen(c)
     let skin='#c78b5f',shade='#825338',coat='#425d58'
     E(0,0,8,2,'#382f2788',null)
     for(let i of [-1,1]){P('#48433b',[i*.5,-12,i*5,-12,i*6,-2,i*2,-2]);B(i*4-2.4,-4,4.8,4,leather);E(i*4+.6,-.8,3,1.3,'#443327')}
     P(coat,[-6,-18,-2,-20,4,-19,6,-16,5,-7,-5,-7])
     P('#b28a58',[-4,-18,1,-15,4,-18,3,-9,-3,-9],shade,.55)
     L(leather,2,-5,-9,5,-9);B(-1,-10,2.4,2,gold)
     E(0,-23,5,5.7,shade);E(.6,-22.5,4.5,5,skin,shade)
     P('#594234',[-4,-23,-2,-20,1,-21,4,-20,5,-22,4,-17,1,-15,-3,-17],ink,.6)
     L('#c5ad86',.7,-2,-18,0,-16.9,2,-17.4)
     for(let i of [-1,1]){E(.7+i*2,-23,1,.8,'#eee1bc',null);E(.9+i*2,-23,.53,.78,ink,null);L(ink,.75,i*2-.4,-24.4,i*2+1.7,-24.5)}
     L(shade,.65,1,-22.6,1.8,-21.3,.4,-21)
     E(0,-26,8,1.8,'#c9a568');P('#b48d53',[-5,-26,-4,-30,2,-31,5,-29,5,-26]);L(coat,1.3,-4,-27,1,-26.8,5,-27)
     for(let i of [-1,1]){
     let u=i*4.4,v=-11-i*2.5
     for(let [f,w] of [[ink,5],[coat,3.5]])L(f,w,5*i,-17,6*i,-14,u,v)
     L(top,1.4,6*i,-14,5*i,-13)
     }
     L(ink,2.8,9,-16,-24,3);L('#ab8352',1.65,9,-16,-24,3)
     P(wood,[-16,-2,-24,1,-27,4,-25,6,-17,1]);L(gold,.6,-25,4,-18,0)
     for(let i of [-1,1]){let a=i*4.4,b=-11-i*2.5;E(a,b,1.9,1.7,skin);L(shade,.42,a-.7,b-.7,a,b+.7);L(shade,.42,a+.1,b-.8,a+.8,b+.4)}
     c.restore()
    }
    exports.draw=(c,e,p,k)=>{
     const s=e.structure,id=e.id||'',tent=s==='lean-to',roll=s==='sleep-roll',tower=e.tower,watch=id==='mini-field-ridge'&&k===2
     const fort=e.mini==='field-ridge'&&k===2
     const wall=['stonewall','highland-wall','crown-wall'].includes(s)&&!id.includes('wolf-packhold')&&!e.roostWall&&e.mini!=='field-cindermaw'
     const timber=e.stronghold==='orc-road-fort'&&s==='stockade';if(!(timber||tent||roll||wall||watch||tower))return false
     c.save();c.translate(p.x,p.y)
     const {P,L,B,E}=pen(c)
     const [f,d,t,m]=[
     ['#9c977d','#676a55','#c7bb94','#56543f'],
     ['#8e9e8a','#5c7266','#bac6ae','#43574f'],
     ['#989c86','#626d61','#c7c6a9','#414a42'],
     ['#968071','#695749','#c3ab91','#4a3931'],
     ['#817d8b','#514d60','#abaab2','#363342']][k]
     const cloth=['#8d8455','#688575','#777e60','#a46744','#726078'][k]
     function sleep(){
     E(0,1,32,7,'#171e1c65',null)
     P(leather,[-31,-3,-17,-12,32,-6,20,5,-26,2])
     P(cloth,[-26,-5,-18,-12,27,-8,30,-4,20,3,-24,0])
     P('#30393266',[-20,-5,26,-3,20,3,-20,0],null)
     for(let x of [-11,1,13])L('#ddd5ab99',1,x,-9,x-4,-5,x-3,-1)
     P('#ded1a7',[-27,-5,-21,-14,-13,-13,-10,-10,-16,-3,-26,-3])
     P(cloth,[-21,-4,-13,-11,-6,-10,-12,0,-22,-1])
     L(gold,1,-20,-3,-12,-2,-7,-9)
     P(cloth,[12,1,21,-10,28,-9,31,-5,23,5,17,6])
     E(19,2,5,4,'#c9b581');E(19,2,3,2.4,cloth);L(leather,2,17,-4,23,-4,26,-1)
     }
     if(timber){
     let u=e.axis;if(!e.picket)E(0,1,34,6,'#1f211c55',null)
     for(let j=0;j<8;j++){let x=(j-3.5)*8.75*u,y=(j-3.5)*3.1;P(j%2?'#886140':'#976c44',[x-4.5,y,x-4.5,y-39,x,y-49,x+4.5,y-39,x+4.5,y]);P('#bd8b57',[x-4,y-39,x,y-48,x+1,y-39],null);L('#cda271',1,x-2,y-37,x-2,y-2)}
     for(let v of [-9,-30]){L(ink,7,-35*u,v-12,35*u,v+12);L('#af7c4f',4.6,-35*u,v-12,35*u,v+12);for(let a of [-25,25])E(a*u,v+a*.355,1.3,1.3,ink)}
     }else if(roll){c.rotate((e.x%2<1?1:-1)*.1);sleep()}
     else if(tent){
     E(1,3,50,10,'#191f1d66',null)
     P('#423e31',[-39,-1,-24,-31,18,-35,42,-2])
     P(cloth,[-44,1,-22,-39,9,-44,37,-36,47,0,10,-2])
     P('#4b493a',[-38,0,-21,-34,11,-2])
     P('#e3cc9e',[-45,1,-22,-39,-16,-36,-32,0])
     P('#302b2444',[-16,-35,36,-35,47,-1,29,-2],null)
     for(let j=0;j<3;j++)L('#ded5aa88',1.2,-15+j*22,-36,10+j*16,-4)
     L(wood,3,-45,2,-22,-38,10,0);L(top,1,-22,-38,35,-36)
     for(let x of [-1,1]){L('#d5be8c',1,x<0?-22:34,-34,x*51,4);L(wood,3,x*51,5,x*52,0)}
     c.save();c.translate(-17,1);c.scale(.57,.62);sleep();c.restore()
     }else{
     // Cross section follows the two ground axes. Only the outer ends have a return face.
     function slice(x,y,w,h,up,depth,blocks,exposed=true,front=f){
     const slope=up*.27/.76, dx=-up*depth,dy=depth*.27/.76
     function pt(a,b,z=0){return [x+a+dx*z,y+slope*a-b+dy*z]}
     function face(color,...v){P(color,v.flat(),m,.85)}
     face(front,pt(0,0),pt(w,0),pt(w,h),pt(0,h))
     if(blocks){
     let rows=Math.max(1,Math.round(h/8))
     for(let j=0;j<rows;j++){
     let b=h*j/rows,v=h*(j+1)/rows
     for(let a=0;a<w-.1;){let r=Math.min(w,a+(j%2&&a===0?9:18))
     face((a+j)%3?front:front===f?'#ffffff22':'#161c2136',pt(a,b),pt(r,b),pt(r,v),pt(a,v))
     L('#f5e9c550',.75,...pt(a+1,v-1),...pt(r,v-1));a=r}
     }}
     if(exposed){let u=up>0?0:w
     face(d,pt(u,0),pt(u,h),pt(u,h,1),pt(u,0,1))
     for(let j=8;j<h;j+=8)L(m,.7,...pt(u,j),...pt(u,j,1))}
     face(t,pt(0,h),pt(w,h),pt(w,h,1),pt(0,h,1))
     }
     function run(w,up,h,deep,n,open,material=f){
     let a=-w*.5+up*deep*.5,b=-up*.355*w*.5-deep*.1775
     L('#1d231d66',7,a,b+2,a+w,b+up*.355*w+2)
     slice(a,b,w,h,up,deep,true,open,material)
     slice(a,b-h,w,4,up,deep,false,open,d)
     for(let j=0;j<n;j++){
     let u=(j+.19)*w/n
     slice(a+u,b+up*.355*u-h-4,w/n*.55,10,up,deep*.81,false,true,material)
     }
     }
     function turret(h,roof){
     const r=33,b=12
     E(0,2,39,11,'#1a211c6b',null)
     for(let u of [1,-1]){
     let x=u>0?-r:0,y=u>0?0:b
     slice(x,y,r,h,u,0,true,false,u>0?f:d)
     for(let j of [0,h-14,h-5])slice(x,y-j,r,4,u,0,false,false,j?d:m)
     for(let j of [0,1]){let a=x+10+j*13,v=y+u*.355*(a-x)-h+23
     L(m,6,a,v-2,a,v+10);L('#232725',3,a,v-2,a,v+10);L(t,.8,a+2,v-2,a+2,v+9)}
     }
     P(t,[-r,-h,0,-h-b,r,-h,0,-h+b],m)
     P(d,[-21,-h,0,-h-7,21,-h,0,-h+7],m)
     if(roof){
     for(let x of [-25,0,25])B(x-2,-h-22,4,x===0?29:23,wood)
     P('#515d55',[-42,-h-19,0,-h-52,42,-h-19,0,-h-6])
     P('#394740',[0,-h-52,42,-h-19,0,-h-6],ink)
     for(let j=1;j<=4;j++){let q=j/5;L('#aeb197',.85,-42*q,-h-52+33*q,0,-h-52+46*q,42*q,-h-52+33*q)}
     L(wood,3,-42,-h-19,0,-h-6,42,-h-19)
     L(ink,2,0,-h-51,0,-h-73);P('#68536c',[1,-h-72,23,-h-70,16,-h-65,23,-h-60,1,-h-61])
     L(gold,1.6,5,-h-68,8,-h-65,12,-h-68)
     }else for(let up of [1,-1])for(let j=0;j<2;j++){let a=j*17;slice((up>0?-33:0)+a,(up>0?0:12)+up*.355*a-h,12,10,up,9,false,true,up>0?f:d)}
     P('#655269',[-24,-h+15,-8,-h+20,-8,-h+38,-16,-h+43,-24,-h+33])
     P(gold,[-22,-h+23,-18,-h+27,-16,-h+23,-13,-h+28,-10,-h+26,-12,-h+32,-21,-h+29],null)
     }
     if(tower||watch)turret(watch?73:65,watch||e.x===2580||e.y===1570)
     else{
     let wild=/stalker-cinder|ashbeast-roost/.test(id)
     let u=e.span?e.span[0]?1:-1:e.greenwoodWall?e.greenwoodWall.a.x===e.greenwoodWall.b.x?-1:1:e.axis||1
     let w=e.span?Math.hypot(...e.span)*.76+1.6:e.greenwoodWall?Math.hypot(e.greenwoodWall.a.x-e.greenwoodWall.b.x,e.greenwoodWall.a.y-e.greenwoodWall.b.y)*.76+1.5:e.len||62
     if(wild){run(47,u,17,10,1,true);for(let j=0;j<3;j++)E(-20+j*14,4,7,4,d)}
     else run(w,u,fort?48:e.hearth?32:k===1?24:k===4?43:36,fort?19:14,Math.max(2,Math.round(w/23)),!(e.span||e.greenwoodWall||e.linked),u<0?d:f)
     }
     }
     c.restore();return true
    }
    
    return exports
  })();
  const art_iron_art = (() => {
    const exports={}
    const ink='#30342b',wood='#8a6342',dark='#574536',gold='#d2af6e',light='#b68b5c',slate='#626d66',stone='#92957f',cream='#d3c9a4'
    function pen(c){
     c.lineJoin='round';c.lineCap='round'
     function poly(a,f,s=ink,w=1.2){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
     const line=(a,s=ink,w=1)=>poly(a,null,s,w),box=(x,y,w,h,f,s=ink)=>poly([x,y,x+w,y,x+w,y+h,x,y+h],f,s)
     function dot(x,y,w,h,f,s=null){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1;c.stroke()}}
     return {poly,line,box,dot}
    }
    function rng(i){return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
    function ledge(c,x,y,w,h,moss=true){
     let {poly,line}=pen(c)
     for(let j=0;j<3;j++){
     let b=y-j*h*.29,d=w*(1-j*.18),a=x-d*.5+j*w*.04
     poly([a,b-3,a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.91,b+1,a+d*.22,b+3],['#55594d','#717667','#858977'][j],'#363c33',.9)
     poly([a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.6,b-h*.16,a+d*.08,b-h*.22],j===2&&moss?'#909451':'#aba995',null)
     line([a+d*.6,b-h*.16,a+d*.52,b+1],'#464c40',.85)
     }
    }
    exports.ground=(c,screen,visible,R,props)=>{
     c.save()
     let {poly,line,dot}=pen(c)
     function patch(x,y,w,h,col,n,r){
     let a=[]
     for(let i=0;i<24;i++){let t=i*Math.PI/12,d=.82+r()*.23;a.push(x+w*d*Math.cos(t),y+h*d*Math.sin(t))}
     poly(a,col,null)
     for(let i=0;i<n;i++){let t=r()*6.28,d=Math.sqrt(r()),u=x+w*d*Math.cos(t),v=y+h*d*Math.sin(t)
     dot(u,v,1+r()*3,.6+r(),['#dac37950','#453b305c','#99855566','#c6893b70'][i%4])}
     }
     function shrub(x,y,r){
     dot(x,y,15,4,'#222a2377')
     for(let j=0;j<10;j++){let u=x+(r()-.5)*22,v=y-r()*9
     poly([u,v+2,u-7,v-6,u-3,v-5,u-3,v-10,u+1,v-7,u+6,v-9,u+3,v-3,u+7,v-4],j<5?'#495e3d':'#748043','#404e33',.65)
     line([u,v,u-2,v-6],'#aba756',.85)}
     }
     for(let q of props){
     let tree=q.highlandsNature==='tree',site=/^settlement|^ironroot-life|^appalachian-(silver|copper|outpost)|^world-life-(field|habitat)|^stronghold/.test(q.id)
     if(!visible(q)||(!tree&&!site))continue
     let {x,y}=screen(q),r=rng(~~(q.x*183+q.y*73))
     patch(x,y,tree?79:88,tree?31:37,tree?'#41391e4a':'#94734f4d',tree?50:23,r)
     if(tree){patch(x,y,54,19,'#91532244',32,r);if(r()<.56)shrub(x+30,y+9,r);else if(r()<.5)ledge(c,x-32,y+6,32,11)}
     if(q.structure?.endsWith('workings'))for(let j=-2;j<=2;j++)ledge(c,x+j*35,y-9,58,22+r()*29)
     }
     for(let [a,b,w,h] of [[2850,1170,284,124],[940,3010,236,80],[480,1010,151,76],[2850,2850,173,67],[3000,2030,115,52],[2170,330,127,53],[750,2180,260,85],[2550,610,220,87]]){
     let {x,y}=screen({x:a,y:b});patch(x,y,w,h,'#a68e6a44',135,rng(a))}
     for(let y=40;y<3400;y+=26){
     let banks=R.channelBanks(2,y)
     for(let k=0;k<2;k++){
     let d=k?-1:1,q={x:banks[k],y},r=rng(y*173+k*62541)
     if(!visible(q)||[950,2300,3000].some(t=>Math.abs(t-y)<56))continue
     let p=screen(q),x=p.x-d*11
     if(Math.sin(y/49+k*8)+r()>.22){dot(x,p.y+3,23,5,'#323c3366');ledge(c,x,p.y,26+r()*30,8+r()*14);if(r()<.52)shrub(x-d*16,p.y-3,r)}
     for(let j=0;j<2;j++){let t=y+r()*24,u=R.channelBanks(2,t)[k]+d*(4+r()*25),a=screen({x:u,y:t})
     line([a.x-6,a.y+2,a.x,a.y,a.x+3,a.y+.4,a.x+10,a.y-2],'#bad6bb77',.9)}
     }}
     c.restore()
    }
    exports.draw=(c,e,p)=>{
     let s=e.structure,id=e.id||''
     let house=s==='highland-stone-house',press=s==='mint-workbench',wall=s==='stonewall'||s==='highland-wall',gate=['entrance','lookout','supply-entrance'].includes(id)
     if(!(house||press||wall||gate))return false
     c.save();c.translate(p.x,p.y)
     let {poly,line,box,dot}=pen(c);if(gate)c.translate(0,9)
     function courses(x,y,w,n){
     for(let j=0;j<n;j++)for(let a=0;a<w;){let b=Math.min(w-a,a===0&&j%2?9:17)
     box(x+a,y-(j+1)*8,b,8,['#888c79','#a0a18b','#929783'][(a+j*2)%3],'#4b5045')
     line([x+a+1,y-(j+1)*8+1,x+a+b-1,y-(j+1)*8+1],'#c6c2a0',.8);a+=b}
     }
     function roof(y,w){
     poly([-w,y,-w+21,y-23,w-19,y-23,w,y],slate)
     for(let j=0;j<4;j++){let a=w-j*5.25
     line([-a,y-j*5.75,a,y-j*5.75],'#404a43',1.3)
     line([-a+2,y-j*5.75-1.3,a-2,y-j*5.75-1.3],'#959880',.9)
     for(let i=-a+10+j%2*6;i<a-6;i+=13)line([i,y-j*5.75,i*.93,y-j*5.75-5],'#454d43',.75)}
     line([-w+21,y-23,w-19,y-23],light,2.5)
     box(-w,y,w*2,3,wood)
     }
     function post(x,y,h){box(x,y,6,h,wood);line([x+1,y+2,x+1,y+h-2],light,1.2)}
     function seal(x,y){
     poly([x-10,y,x+10,y,x+9,y+20,x,y+25,x-9,y+20],'#604c61')
     poly([x-6,y+7,x-3,y+10,x,y+5,x+3,y+10,x+6,y+7,x+4,y+15,x-4,y+15],gold,null)}
     if(house||press){
     dot(3,3,63,12,'#272b2466')
     poly([37,-44,51,-51,51,-7,37,2],dark)
     courses(-40,3,80,2)
     if(house){
     let flip=+id.slice(-1)%2
     if(flip)c.scale(-1,1)
     for(let j=0;j<6;j++){box(-40,-49+j*6,80,6,j%2?'#916b48':'#a47c54',dark);line([-40,-44+j*6,40,-44+j*6],'#d6bd88',.85)}
     box(-12,-35,21,29,dark);box(-9,-33,15,27,wood);dot(3,-19,1.6,1.6,gold)
     for(let x of [-33,17]){box(x,-33,14,15,'#596e62');line([x+7,-33,x+7,-18],cream);line([x,-26,x+14,-26],cream)}
     roof(-45,51);courses(20,-49,17,4);box(18,-83,21,4,slate)
     box(-44,-9,88,6,wood);for(let x of [-42,-17,12,37])post(x,-38,30)
     for(let x of [-42,16]){box(x,-20,26,3,light);for(let j=1;j<4;j++)line([x+j*6,-17,x+j*6,-9],dark,2)}
     for(let j=0;j<3;j++)box(-13-j,-7+j*4,25+j*2,4,light)
     poly([-52,-34,-39,-45,39,-45,52,-34],'#7c816e');box(-52,-34,104,3,wood)
     }else{
     box(-40,-55,80,43,'#484035')
     for(let x of [-43,37])post(x,-56,52)
     roof(-55,53);seal(-28,-53)
     box(-30,-17,60,8,wood)
     for(let x of [-14,10])post(x,-43,26)
     box(-18,-44,37,5,light)
     for(let j=0;j<6;j++)line([-3,-50+j*4,4,-52+j*4],cream,2.7)
     box(-7,-27,15,5,slate);line([-21,-52,21,-52],ink,3)
     for(let x of [-21,21])dot(x,-52,4,4,stone,ink)
     for(let i=0;i<5;i++)dot(24,-18-i*2,5,2,'#d2cdb3',dark)
     }
     }else if(wall){
     if(id.includes('wolf')){dot(0,1,32,6,'#20241e66');ledge(c,0,0,62,28)}
     else if(e.tower){
     courses(-22,3,44,9);poly([22,3,33,-5,33,-77,22,-69],slate)
     poly([-22,-69,22,-69,33,-77,-11,-77],cream)
     for(let x of [-20,-4,12])box(x,-77,9,9,stone)
     box(-3,-54,6,15,ink);seal(0,-34)
     }else{
     let [a,b]=e.span||(+id.slice(-1)%2?[53,0]:[0,53]),w=Math.abs(a-b)*.76+3,n=e.hearth?4:e.span?6:4
     c.transform(1,(a+b)/(a-b)*.27/.76,0,1,0,0)
     let x=-w/2,y=-8*n;box(x,0,w,6,"#262a2399",null)
     courses(x,0,w,n);poly([x,y,x+9,y-7,x+w+9,y-7,x+w,y],cream);poly([x+w,y,x+w+9,y-7,x+w+9,-7,x+w,0],slate)
     for(let j=1;j<w-8;j+=w/2){box(x+j,y-8,11,9,stone);poly([x+j,y-8,x+j+8,y-14,x+j+19,y-14,x+j+11,y-8],cream)}
     }
     }else if(gate){
     let mine=id==='entrance',keep=id==='lookout'
     dot(3,1,61,8,"#28292370");if(mine){for(let j=-2;j<=2;j++)ledge(c,j*36,-4,64,74-13*Math.abs(j),true)}
     else{
     courses(-52,0,104,keep?11:9)
     let y=keep?-88:-72
     poly([52,0,66,-9,66,y-9,52,y],slate);poly([-52,y,-38,y-9,66,y-9,52,y],cream)
     for(let x=-50;x<51;x+=22)box(x,y-10,12,10,stone)
     if(keep){for(let x of [-32,26])post(x,-126,38);roof(-124,43)
     box(-18,-96,36,7,dark)
     poly([-15,-96,-19,-107,-11,-104,-7,-118,0,-110,6,-120,9,-106,16,-111,13,-96],'#cf7c39',dark)
     poly([-8,-96,-9,-103,-3,-101,1,-111,7,-96],gold,null)
     }else seal(0,-85)
     }
     poly([-28,0,-28,-37,-16,-52,16,-52,28,-37,28,0],'#222a25')
     for(let a of [-1,1]){post(a*31-3,-54,54);line([a*29,-30,a*9,-51],wood,6);box(a*40-4,-37,8,12,gold);box(a*40-6,-40,12,4,dark)}
     box(-39,-57,78,7,light)
     if(mine){roof(-59,48);for(let i=0;i<6;i++)box(-20-i,-12+i*5,40+2*i,3,wood);for(let j of [-1,1])line([j*12,-12,j*18,18],stone,3)}
     else box(-29,-3,58,5,stone)
     }
     c.restore();return true
    }
    
    return exports
  })();
  const art_slate = (() => {
    const exports={}
    const ink='#30342b',wood='#8a6342',dark='#574536',gold='#d2af6e',light='#b68b5c',slate='#626d66',stone='#92957f',cream='#d3c9a4'
    exports.pen=pen;function pen(c){
     c.lineJoin='round';c.lineCap='round'
     function poly(a,f,s=ink,w=1.2){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
     const line=(a,s=ink,w=1)=>poly(a,null,s,w),box=(x,y,w,h,f,s=ink)=>poly([x,y,x+w,y,x+w,y+h,x,y+h],f,s)
     function dot(x,y,w,h,f,s=null){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1;c.stroke()}}
     return {poly,line,box,dot}
    }
    function rng(i){return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
    function ledge(c,x,y,w,h,moss=true){
     let {poly,line}=pen(c)
     for(let j=0;j<3;j++){
     let b=y-j*h*.29,d=w*(1-j*.18),a=x-d*.5+j*w*.04
     poly([a,b-3,a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.91,b+1,a+d*.22,b+3],['#55594d','#717667','#858977'][j],'#363c33',.9)
     poly([a+d*.14,b-h*.37,a+d*.69,b-h*.47,a+d,b-h*.27,a+d*.6,b-h*.16,a+d*.08,b-h*.22],j===2&&moss?'#909451':'#aba995',null)
     line([a+d*.6,b-h*.16,a+d*.52,b+1],'#464c40',.85)
     }
    }
    exports.draw=(c,e,p)=>{
     let s=e.structure,id=e.id||''
     let house=s==='highland-stone-house',press=s==='mint-workbench',wall=s==='stonewall'||s==='highland-wall',gate=['entrance','lookout','supply-entrance'].includes(id)
     if(!(house||press||wall||gate))return false
     c.save();c.translate(p.x,p.y)
     let {poly,line,box,dot}=pen(c);if(gate)c.translate(0,9)
     function courses(x,y,w,n){
     for(let j=0;j<n;j++)for(let a=0;a<w;){let b=Math.min(w-a,a===0&&j%2?9:17)
     box(x+a,y-(j+1)*8,b,8,['#888c79','#a0a18b','#929783'][(a+j*2)%3],'#4b5045')
     line([x+a+1,y-(j+1)*8+1,x+a+b-1,y-(j+1)*8+1],'#c6c2a0',.8);a+=b}
     }
     function roof(y,w){
     poly([-w,y,-w+21,y-23,w-19,y-23,w,y],slate)
     for(let j=0;j<4;j++){let a=w-j*5.25
     line([-a,y-j*5.75,a,y-j*5.75],'#404a43',1.3)
     line([-a+2,y-j*5.75-1.3,a-2,y-j*5.75-1.3],'#959880',.9)
     for(let i=-a+10+j%2*6;i<a-6;i+=13)line([i,y-j*5.75,i*.93,y-j*5.75-5],'#454d43',.75)}
     line([-w+21,y-23,w-19,y-23],light,2.5)
     box(-w,y,w*2,3,wood)
     }
     function post(x,y,h){box(x,y,6,h,wood);line([x+1,y+2,x+1,y+h-2],light,1.2)}
     function seal(x,y){
     poly([x-10,y,x+10,y,x+9,y+20,x,y+25,x-9,y+20],'#604c61')
     poly([x-6,y+7,x-3,y+10,x,y+5,x+3,y+10,x+6,y+7,x+4,y+15,x-4,y+15],gold,null)}
     if(house||press){
     dot(3,3,63,12,'#272b2466')
     poly([37,-44,51,-51,51,-7,37,2],dark)
     courses(-40,3,80,2)
     if(house){
     let flip=+id.slice(-1)%2
     if(flip)c.scale(-1,1)
     for(let j=0;j<6;j++){box(-40,-49+j*6,80,6,j%2?'#916b48':'#a47c54',dark);line([-40,-44+j*6,40,-44+j*6],'#d6bd88',.85)}
     box(-12,-35,21,29,dark);box(-9,-33,15,27,wood);dot(3,-19,1.6,1.6,gold)
     for(let x of [-33,17]){box(x,-33,14,15,'#596e62');line([x+7,-33,x+7,-18],cream);line([x,-26,x+14,-26],cream)}
     roof(-45,51);courses(20,-49,17,4);box(18,-83,21,4,slate)
     box(-44,-9,88,6,wood);for(let x of [-42,-17,12,37])post(x,-38,30)
     for(let x of [-42,16]){box(x,-20,26,3,light);for(let j=1;j<4;j++)line([x+j*6,-17,x+j*6,-9],dark,2)}
     for(let j=0;j<3;j++)box(-13-j,-7+j*4,25+j*2,4,light)
     poly([-53,-34,-46,-45,46,-45,53,-34],slate)
     for(let j=0;j<2;j++){let w=52-j*3.4,y=-34-j*5.5
     line([-w,y,w,y],'#3b4441',1.4);line([-w,y-1,w,y-1],'#989c8d',.85)
     for(let x=-w+9+j*7;x<w-3;x+=13)line([x,y,x*.94,y-5],'#404943',.85)}
     box(-53,-34,106,3,wood)
     }else{
     box(-40,-55,80,43,'#484035')
     for(let x of [-43,37])post(x,-56,52)
     roof(-55,53);seal(-28,-53)
     box(-30,-17,60,8,wood)
     for(let x of [-14,10])post(x,-43,26)
     box(-18,-44,37,5,light)
     for(let j=0;j<6;j++)line([-3,-50+j*4,4,-52+j*4],cream,2.7)
     box(-7,-27,15,5,slate);line([-21,-52,21,-52],ink,3)
     for(let x of [-21,21])dot(x,-52,4,4,stone,ink)
     for(let i=0;i<5;i++)dot(24,-18-i*2,5,2,'#d2cdb3',dark)
     }
     }else if(wall){
     if(id.includes('wolf')){dot(0,1,32,6,'#20241e66');ledge(c,0,0,62,28)}
     else if(e.tower){
     courses(-22,3,44,9);poly([22,3,33,-5,33,-77,22,-69],slate)
     poly([-22,-69,22,-69,33,-77,-11,-77],cream)
     for(let x of [-20,-4,12])box(x,-77,9,9,stone)
     box(-3,-54,6,15,ink);seal(0,-34)
     }else{
     let [a,b]=e.span||(+id.slice(-1)%2?[53,0]:[0,53]),w=Math.abs(a-b)*.76+3,n=e.hearth?4:e.span?6:4
     c.transform(1,(a+b)/(a-b)*.27/.76,0,1,0,0)
     let x=-w/2,y=-8*n;box(x,0,w,6,"#262a2399",null)
     courses(x,0,w,n);poly([x,y,x+9,y-7,x+w+9,y-7,x+w,y],cream);poly([x+w,y,x+w+9,y-7,x+w+9,-7,x+w,0],slate)
     for(let j=1;j<w-8;j+=w/2){box(x+j,y-8,11,9,stone);poly([x+j,y-8,x+j+8,y-14,x+j+19,y-14,x+j+11,y-8],cream)}
     }
     }else if(gate){
     let mine=id==='entrance',keep=id==='lookout'
     dot(3,1,61,8,"#28292370");if(mine){for(let j=-2;j<=2;j++)ledge(c,j*36,-4,64,74-13*Math.abs(j),true)}
     else{
     courses(-52,0,104,keep?11:9)
     let y=keep?-88:-72
     poly([52,0,66,-9,66,y-9,52,y],slate);poly([-52,y,-38,y-9,66,y-9,52,y],cream)
     for(let x=-50;x<51;x+=22)box(x,y-10,12,10,stone)
     if(keep){for(let x of [-32,26])post(x,-126,38);roof(-124,43)
     box(-18,-96,36,7,dark)
     poly([-15,-96,-19,-107,-11,-104,-7,-118,0,-110,6,-120,9,-106,16,-111,13,-96],'#cf7c39',dark)
     poly([-8,-96,-9,-103,-3,-101,1,-111,7,-96],gold,null)
     }else seal(0,-85)
     }
     poly([-28,0,-28,-37,-16,-52,16,-52,28,-37,28,0],'#222a25')
     for(let a of [-1,1]){post(a*31-3,-54,54);line([a*29,-30,a*9,-51],wood,6);box(a*40-4,-37,8,12,gold);box(a*40-6,-40,12,4,dark)}
     box(-39,-57,78,7,light)
     if(mine){roof(-59,48);for(let i=0;i<6;i++)box(-20-i,-12+i*5,40+2*i,3,wood);for(let j of [-1,1])line([j*12,-12,j*18,18],stone,3)}
     else box(-29,-3,58,5,stone)
     }
     c.restore();return true
    }
    
    return exports
  })();
  const art_kennel = (() => {
    const exports={}
    const {pen}=art_slate
    exports.ground=(c,screen)=>{
     c.save()
     const q=(x,y)=>{let a=screen({x,y});return [a.x,a.y]}
     const {dot:D}=pen(c)
     const links=[[2700,1200,2800,1390],[2700,1190,2820,1145],[2820,1390,2900,1310],[2820,1145,2900,1310]]
     for(let [a,b,x,y] of links){
     let s=q(a,b),t=q(x,y)
     for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(...s);c.quadraticCurveTo((s[0]+t[0])/2-8,(s[1]+t[1])/2+9,...t);c.lineCap='round';c.strokeStyle=['#99805224','#a78c5833','#c5a16b52'][j];c.lineWidth=[31,22,13][j];c.stroke()}
     for(let j=1;j<35;j++){const t=j/35;D(...q(a+(x-a)*t+Math.sin(j*4)*24,b+(y-b)*t+Math.cos(j*3)*28),1.5,.75,'#e0c48755')}
     }
     c.restore()
    }
    exports.draw=(c,p,pups)=>{
     c.save();c.translate(p.x,p.y)
     const {poly:P,line:L,dot:D}=pen(c),ink='#3c3024',light='#b29262',wood='#79573b'
     function timber(a,b,w){L([...a,...b],ink,w+2);L([...a,...b],wood,w);L([a[0],a[1]-w*.29,b[0],b[1]-w*.29],light,1.1)}
     function bed(x,y,s,dog){
     c.save();c.translate(x,y);c.scale(s,s)
     D(0,5,56,17,'#26352168')
     P([-49,0,-3,-19,49,-3,4,16],'#70583e')
     for(let j=0;j<2;j++)timber([-46,-j*7],[-3,-18-j*7],5)
     for(let j=0;j<2;j++)timber([-2,-18-j*7],[46,-2-j*7],5)
     for(let [a,b] of [[-46,0],[-3,-18],[46,-2]]){timber([a,b],[a,b-14],6);D(a,b-14,3.6,1.8,light,ink)}
     D(0,-4,43,13,'#b2894b',ink)
     D(0,-4,33,10,'#8e6d44')
     for(let j=0;j<60;j++){
     let a=j*2.4,r=32+j%11,X=r*Math.cos(a),Y=r*.3*Math.sin(a)-5
     L([X-4,Y-1,X+3,Y+Math.sin(j)*2],j%3?'#e5c485':'#c59d60',1.8)}
     if(!dog){
     P([-36,-6,-28,-12,-4,-15,8,-10,26,-10,33,-4,24,-1,23,5,14,3,-2,7,-15,1,-27,2],'#9b6844',ink)
     L([-25,-7,-14,-6,-4,-11,8,-6,19,-7],'#d6a270',2)
     D(17,-10,15,6,'#cba66e',ink);D(6,-9,5,5,'#967448',ink)
     L([9,-15,11,-8,9,-5],ink,2)
     }else{
     c.save();if(dog===2)c.scale(-1,1)
     let fur=dog===1?'#9b7953':'#71604d',cream='#e6c898'
     D(-5,-11,26,14,fur,ink)
     D(5,-6,17,9,cream,ink)
     P([-28,-16,-28,-8,-22,-3,-7,-1,3,-3,0,2,-14,5,-27,1,-33,-8],fur)
     P([-8,-1,3,-3,0,2,-12,4],cream,null)
     D(13,-12,14,11,fur,ink)
     P([3,-16,-1,-28,10,-21,18,-21,27,-27,24,-13],fur)
     P([4,-18,2,-24,8,-20],'#cd9077',null)
     D(19,-7,10,5,cream);D(27,-8,3.2,2.3,ink)
     L([10,-13,13,-11,17,-13],ink,1.7);D(7,-2,6,2.8,cream,ink);c.restore()}
     timber([-46,1],[4,16],4);timber([4,16],[46,0],4)
     for(let j of [-36,35,4]){let k=15-Math.abs(j)*.29;D(j,k,2,1.4,'#d1b47e',ink)}
     c.restore()}
     if(pups){bed(34,-10,.70,1);bed(-30,12,.73,2)}
     else{bed(0,0,1.08,0);D(-52,15,12,5,wood,ink);D(-52,12,12,5,light,ink);D(-52,12,9,3,'#789595',ink);L([-56,11,-52,11],'#dee2c4',1.2)}
     c.restore()
    }
    
    return exports
  })();
  const art_shortpier = (() => {
    return (c,screen,d,k)=>{
     c.save();c.lineJoin='round'
     let march=k===1,lo=march?d.y1:d.x1,hi=march?d.y2:d.x2,st=march?d.x1:d.y1,en=march?d.x2:d.y2
     function p(a,b,z=0){let q=screen(march?{x:b,y:a}:{x:a,y:b});return [q.x,q.y-z]}
     function path(f,s,w,...v){c.beginPath();for(let a of v)c.lineTo(...a);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
     const beam=(u,v,w,col)=>{path(null,'#423729',w+2,u,v);path(null,col,w,u,v)}
     for(let b of [st+7,en-7])for(let a of [lo+6,(lo+hi)/2,hi-6])beam(p(a,b,-22),p(a,b,4),8,'#695342')
     for(let b of [st+5,en-5])beam(p(lo,b,-6),p(hi,b,-6),11,'#614931')
     beam(p(hi,st,-6),p(hi,en,-6),11,'#75533a')
     let n=Math.ceil((hi-lo)/14)
     for(let j=0;j<n;j++){
     let a=lo+j*(hi-lo)/n,t=lo+(j+1)*(hi-lo)/n
     path(['#9b7954','#a78a62','#9c805a','#b0926b'][j%4],'#554332',1,p(a,st),p(t,st),p(t,en),p(a,en))
     path(null,'#d4b88b',.95,p(a+2,st),p(a+2,en))
     for(let b of [st+7,en-7]){let [x,y]=p(a+7,b);c.fillStyle='#473c32';c.fillRect(x-1,y-1,2,2)}
     }
     for(let b of [st+4,en-4]){
     let prev
     for(let a of [lo+4,(lo+hi)/2,hi-4]){
     let [x,y]=p(a,b)
     beam([x,y+9],[x,y-22],8,'#795438')
     for(let h of [12,15,22]){c.beginPath();c.ellipse(x,y-h,5,2,0,0,7);c.fillStyle=h===22?'#c9a578':'#c9af7a';c.fill();c.lineWidth=.7;c.strokeStyle='#483827';c.stroke()}
     if(prev&&((march&&b===st+4)||(!march&&b===st+4)||march&&a!==hi-4||!march&&a===hi-4)){
     let [u,v]=prev;c.beginPath();c.moveTo(u,v-15);c.quadraticCurveTo((u+x)/2,(v+y)/2-2,x,y-15);c.strokeStyle='#4f402d';c.lineWidth=3.6;c.stroke();c.lineWidth=1.7;c.strokeStyle='#ceb481';c.stroke()}
     prev=[x,y]
     }}
     const [x,y]=p(march?hi-30:lo+31,st+26)
     for(let r=12;r>=4;r-=3){c.beginPath();c.ellipse(x,y,r,r*.48,0,0,7);c.strokeStyle='#4f3d2d';c.lineWidth=3;c.stroke();c.strokeStyle='#cdaf7f';c.lineWidth=1.9;c.stroke()}
     if(march){
     const a=1830,b=2410
     const at=(d,s)=>{const v=screen({x:a-d*.184+s*.983,y:b+d*.983+s*.184});return [v.x,v.y]}
     for(let i=-2;i<2;i++){
     const t=i*10
     path(i<0?'#a8977c':'#9c8058','#5a4d3f',1,at(t,-34),at(t,34),at(t+10,34),at(t+10,-34))}
     beam(at(0,-35),at(0,35),4,'#694932')
     for(let s of [-34,34]){let [x,y]=at(0,s);beam([x,y+3],[x,y-14],6,'#775334');beam([x-3,y-14],[x+3,y-14],2,'#ddbd83')}
     }
     c.restore()
    }
  })();
  const moltenBands = [[0, 14, 3.8, '#ffb638'], [3, 12, 1.7, '#ffea89'], [8, 11, 1.05, '#fff9c1']];
  function moltenCore(y) {
    return .51 + .118 * Math.sin(y * .031) + .08 * Math.sin(y * .089 + 1.5);
  }
  const art_molten = (() => {
    // World-space bands and shear fractures. The hot core winds between cooling rafts.
    return (poly,banks,x1,x2,y1,y2)=>{
     const s=Math.sin, pt=(t,y)=>{y=Math.max(y1,Math.min(y,y2));const [l,r]=banks?banks(y):[x1,x2];return {x:l+(r-l)*t,y}}
     const core=moltenCore
     function band(mid,r,fill,q=0){
     let a=[],b=[]
     for(let y=y1;y<y2+6;y+=6){
     let h=r*(1+q*(s(y*.051)+.34*s(y*.177))),m=mid(y)
     a.push(pt(m-h,y));b.push(pt(m+h,y))}
     poly(a.concat(b.reverse()),fill)}
     band(()=>.5,.65,'#b8492326');band(()=>.5,.554,'#302935')
     band(()=>.5,.49,'#78302a');band(()=>.5,.403,'#b73d21',.1)
     band(core,.244,'#df5522',.24);band(core,.12,'#f7822c',.43)
     band(y=>core(y)+.036*s(y*.125),.041,'#ffc457',.65)
     let seed=x1*73+y1,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     for(let side of [1,-1]){
     for(let y=y1;y<y2;){
     let d=14+rnd()*33,t=.04+rnd()*.13,m=side===1?0:1
     let p=(u,v)=>pt(m+u*side,y+d*v)
     let v=[p(-.04,0),p(.045,-.09),p(t,.33),p(t*.88,.72),p(.052,1),p(-.04,1)]
     poly(v,'#3b3037');poly([v[0],v[1],v[2],p(t*.54,.59),p(-.02,.81)],rnd()<.48?'#594047':'#493944')
     poly([v[2],v[3],p(t*.93,.55),p(t-.035,.38)],'#9d4e39');y+=d}
     for(let y=y1+8;y<y2;y+=10+rnd()*24){
     let f=core(y),t=f+side*(.08+.24*rnd()),d=6+rnd()*38,w=.02+.09*rnd()
     let p=(u,v)=>pt(t+side*w*u+(core(y+v*d)-f)*.54,y+d*v)
     poly([p(0,0),p(1,.16),p(.81,.69),p(.2,1),p(-.35,.34)],rnd()<.5?'#6a302d':'#953126')
     poly([p(0,0),p(-.35,.34),p(.15,.95),p(-.12,.55)],'#ff9935')
     if(rnd()<.7)poly([p(-.72,.24),p(-.47,.36),p(-.53,.62)],'#ffda7a')
     }}
    }
  })();
  const art_splitart = (() => {
    const slate=art_slate
    return (c,e,p,k)=>{
     const a=e.portArt
     if(a==='nest'||a==='pups')return art_kennel.draw(c,p,a==='pups')
     if(a==='wall')return art_cast(c,p,k,e.geometry)
     if(a==='house')return slate.draw(c,e,p)
     if(a==='tent'){c.save();c.translate(p.x,p.y);c.scale(1.18,1.18);art_timber(c,{x:0,y:0},k,2);c.restore();return}
     c.save();c.translate(p.x,p.y)
     const {poly:P,box:B,dot:D,line:L}=slate.pen(c),ink='#302e29',oak='#916741',beam='#644830',light='#c89e67',gold='#eac478',metal='#464844',stone=k===1?'#a1a58e':'#969886',cap='#cfcaac',shade=k===1?'#627768':'#676e66',roof=k===1?'#547366':'#525e5b'
     const bar=(x,y,u,v,w=5,f=oak)=>{L([x,y,u,v],ink,w+2);L([x,y,u,v],f,w);L([x-1,y-1,u-1,v-1],light,.9)}
     function courses(x,y,w,h){
     for(let j=0;j<h;j++)for(let i=0;i<w;){
     let t=Math.min(w-i,i===0&&j%2?9:18)
     B(x+i,y-8*j-8,t,8,[stone,k===1?'#adb59c':'#a3a28d',stone,'#888e7e'][(i+j)%4],'#45493e')
     L([x+i+1,y-8*j-7,x+i+t-1,y-8*j-7],cap,.7);i+=t}}
     function tiles(x,y,w,n){
     for(let j=n-1;j>=0;j--){
     let b=y-j*6,r=w-j*5
     P([x-r,b,x-r+5,b-7,x+r-5,b-7,x+r,b],roof)
     L([x-r+1,b-1,x+r-1,b-1],'#9fa894',1)
     for(let i=-r+8+j%2*6;i<r-5;i+=13)L([x+i,b,x+i*.92,b-6],'#37433e',.9)}
     B(x-w,y,w*2,3,beam);B(x-w+5*n,y-n*6-3,(w-5*n)*2,3,light)}
     function lamp(x,y){B(x-6,y-12,12,17,metal);B(x-4,y-10,8,12,'#ffd880');L([x,y-10,x,y+2],oak,1);P([x-8,y-12,x,y-19,x+8,y-12],roof)}
     function fire(x,y){
     D(x,y,16,5,'#c55829')
     for(let i of [-9,0,8]){let d=x+i;P([d-6,y,d-8,y-10,d-3,y-8,d+2,y-(i?18:25),d+7,y-9,d+4,y],i?'#de7130':'#ffc659',null)}
     D(x,y-2,9,3,'#ffdc74')}
     if(a==='pay'&&k===2&&e.id==='ironroot-life-stonecross-0')c.scale(.65,.65)
     D(0,3,a==='mine'?95:a==='gate'?66:45,10,'#1f281e60')
     if(a==='gate'){
     const oak='#b29662',beam='#8d724b',light='#d5b884'
     const bar=(x,y,u,v,w=5,f=oak)=>{L([x,y,u,v],'#564632',w+2);L([x,y,u,v],f,w);L([x-1,y-1,u-1,v-1],light,1)}
    
     const pt=(u,z)=>[-u*.76,u*.27-z]
     function log(u,v,x,y,w,col){bar(...pt(u,v),...pt(x,y),w,col)}
     for(let d of [-1,1]){
     let u=63*d
     log(u,0,u,94,14);log(u,40,u*.48,74,7);log(u+9*d,0,u+9*d,83,8,beam)
     for(let h of [7,49,69])log(u-8,h,u+8,h,4,metal)
     for(let j=0;j<5;j++){
     let [x,y]=pt(u,0),b=x+d*j*5,f=y-j*1.8
     B(b-3,f-57,6,57,j%2?oak:beam)}
     let [x,y]=pt(u,0);for(let h of [6,40])bar(x,y-h,x+22*d,y-h-8,3,light)
     lamp(x,y-56)}
     log(-80,76,80,76,12)
     for(let i=-6;i<=6;i++)log(i*12,84,i*12,94+(i%2?5:0),7,i%2?beam:oak)
     log(-82,86,82,86,4)
     c.save();c.transform(1,-.27/.76,0,1,0,0)
     art_insignia.shield(c,(a,h)=>[a,-h],76,1.17);c.restore()
     }else if(a==='quaylight'){
     bar(0,0,0,-57,4,beam);B(-5,-8,10,9,shade);bar(-2,-56,17,-56,3);bar(0,-44,11,-55,2)
     lamp(14,-37)
     }else if(a==='textile'){
     c.scale(.91,.91);c.translate(-86,0)
      D(79,6,87,13,'#202e285c')
     courses(24,3,122,9)
     P([146,3,164,-8,164,-75,146,-65],shade)
     for(let j=0;j<8;j++)L([146,3-8*j,164,-8-8*j],'#47554b')
     B(33,-63,111,53,'#715237')
     for(let y=-61;y<-9;y+=7)L([34,y,142,y],beam)
     B(45,-56,35,47,ink);B(48,-54,29,44,oak)
     for(let x=53;x<77;x+=6)L([x,-53,x,-11],beam)
     for(let y of [-49,-24])B(48,y,28,4,metal)
     D(71,-34,2,2,gold,ink)
     B(92,-54,40,18,ink)
     for(let x=96;x<130;x+=7)B(x,-53,4,16,'#d6b778')
     B(89,-37,46,4,light)
     P([27,-6,40,-13,143,-13,152,-6],light);B(28,-6,124,6,beam)
     for(let j=0;j<3;j++){B(42-j*2,-8+j*4,40+4*j,5,oak);L([42-j*2,-8+j*4,82+j*2,-8+j*4],light,1.4)}
     for(let x of [39,85,143]){bar(x,-6,x,-67,5);bar(x,-45,x+(x===143?-15:15),-62,3)}
     B(22,-69,130,7,beam)
     P([145,-66,166,-76,137,-99,118,-94],'#3f584e')
     tiles(85,-68,69,5)
     lamp(39,-42);lamp(143,-42)
     // Bound silks and a brass clasped coffer
     B(89,-21,30,15,beam);B(88,-26,32,7,'#986d45')
     for(let x of [93,113])B(x,-26,3,20,metal)
     B(101,-22,6,7,gold);D(104,-19,1,1,ink)
     for(let [x,y,col,hi] of [[123,-10,'#633a5a','#ae7490'],[130,-10,'#346562','#76aa94'],[137,-10,'#803c42','#cc7363']]){
     P([x-3,y,x-7,y-31,x,y-32,x+4,y],col)
     L([x-2,y-4,x-5,y-29],hi,2)
     for(let t of [5,8,24])L([x-3-t*.12,y-t,x+3-t*.12,y-t],gold,1.4)
     D(x-3.5,y-31,3.6,2,hi,ink);D(x-3.5,y-31,1.6,1,beam)}
     for(let [y,f] of [[-29,'#643751'],[-34,'#ad5455'],[-39,'#decba2']]){B(92,y,21,5,f);L([97,y,97,y+4],gold,1.3)}
     }else if(a==='beacon'){
     let tall=a==='light'
     c.scale(tall?1.12:1.16,tall?1.12:1.16)
     P([22,1,36,-8,28,-97,16,-91],shade)
     for(let j=0;j<11;j++){let r=26-j*.67;courses(-r,-j*8,2*r,1)}
     for(let j of [0,36,78]){let r=28-j*.08;B(-r,-j-5,r*2,6,shade);L([-r,-j-5,r,-j-5],cap,2)}
     B(-11,-30,22,30,ink);B(-9,-28,18,27,beam)
     for(let i=-7;i<=7;i+=5)L([i,-27,i,-2],oak,1.3)
     for(let y of [-23,-7])B(-9,y,7,2,metal)
     D(5,-14,1.8,1.8,gold,ink)
     for(let j of [49,66])B(-3,-j,6,10,ink)
     B(-31,-94,62,6,beam);B(-20,-124,40,30,metal)
     for(let j of [-15,-5,5])B(j,-120,9,24,j===-5?'#fff0ad':'#eaba5f')
     for(let x=-29;x<31;x+=10)bar(x,-94,x,-103,2)
     bar(-31,-104,30,-104,2);tiles(0,-126,30,5);bar(0,-157,0,-166,3)
     B(-15,0,30,4,stone);B(-18,4,36,4,shade)
     }else if(a==='pay'){
     B(-17,-43,34,36,beam)
     D(-4,-49,15,17,'#c78c60',ink);D(-5,-50,13,14,'#e6b58a')
     P([-19,-51,-17,-40,-10,-33,0,-33,9,-42,8,-49,4,-41,-6,-43,-13,-40],'#624535')
     for(let x of [-11,0])D(x,-50,1.6,2.6,ink)
     L([-9,-39,-3,-39],light,1.3)
     D(-4,-61,19,7,'#674c36',ink);P([-18,-61,-14,-69,-2,-73,10,-68,11,-61],roof);B(-18,-63,29,3,light)
     P([-27,-12,-25,-30,-13,-36,-5,-28,5,-36,20,-32,25,-13],'#51605b')
     B(-13,-30,16,17,oak)
     for(let x of [-36,30])B(x,-9,7,20,beam)
     B(-38,-7,76,14,oak);B(-39,1,78,4,beam)
     P([-44,-9,-36,-20,35,-20,44,-9,44,-5,-44,-5],light)
     P([-12,-10,-8,-19,16,-19,12,-10],'#ebe0b5')
     for(let y of [-16,-14,-12])L([-6,y,8,y],oak,.7)
     for(let x of [-30,-20,28])for(let t=0;t<(x===-20?2:4);t++)D(x,-13-t*2,5,2.2,'#c9ccc1',metal)
     bar(-20,-26,-9,-20,6);D(-9,-20,4,4,'#daa579',ink)
     L([-6,-16,-14,-35],ink,1.6);P([-13,-29,-20,-37,-18,-42,-12,-36],cap)
     bar(15,-27,18,-19,6);D(18,-18,4,4,'#daa579',ink)
     }else if(a==='mine'){
     for(let d of [-1,1]){
     c.save();c.scale(d,1)
     for(let j=0;j<4;j++){let x=38-j*7,y=-j*24,r=71-j*10
     P([x,y,x+r,y-3,x+r-8,y-24,x+18,y-30,x-12,y-20],j%2?shade:'#777c70')
     P([x-10,y-20,x+12,y-32,x+r-18,y-31,x+r-8,y-24,x+18,y-22],j===3?'#868b5b':'#a7a795')
     L([x+28,y-23,x+35,y-12,x+31,y-2],'#42483f',1.5)}
     c.restore()}
     B(-47,-87,94,88,'#21241e')
     for(let j of [-1,1]){
     bar(46*j,0,46*j,-88,13);bar(45*j,-45,14*j,-81,8)
     for(let y of [-12,-62])B(46*j-8,y,16,6,metal)
     lamp(62*j,-39)}
     bar(-60,-83,60,-83,11);tiles(0,-91,67,5)
     for(let j=0;j<7;j++)bar(-22-j*2,-6+j*5,22+j*2,-6+j*5,3)
     for(let j of [-1,1])L([j*13,-12,j*23,27],'#adb0a2',3)
     }else if(a==='seat'){
     P([-36,-11,-24,-17,28,-17,35,-7,16,0,-35,0],shade)
     for(let x of [-29,18])B(x,-13,11,17,shade)
     B(-31,-39,62,23,stone);B(-33,-42,66,5,cap)
     for(let x of [-15,0,15])P([x-5,-29,x,-34,x+5,-29,x,-24],shade)
     P([-34,-12,-24,-22,36,-22,26,-12],cap);B(-34,-12,60,6,stone)
     for(let x of [-34,19]){B(x,-24,9,16,shade);B(x-1,-25,12,4,cap)}
     }else{
     const forge=a==='forge'
     P([23,1,37,-8,37,-54,23,-45],shade)
     courses(-28,1,55,6);B(-18,-29,36,26,ink)
     B(-32,-49,64,6,shade)
     if(forge){
     courses(-9,-67,23,4);B(-12,-102,29,6,metal)
     P([-35,-49,-11,-75,15,-75,34,-49],metal);L([-26,-54,27,-54],light,2)
     for(let x of [-18,0,18])D(x,-58,1.4,1.4,cap)
     for(let x of [-25,20])B(x,-44,5,41,metal)
     B(-31,-10,60,9,metal);fire(-1,-11)
     P([34,-24,56,-38,65,-26,47,-14,32,-15],oak);bar(36,-19,62,-31,3,light)
     B(-58,-9,22,14,beam);P([-71,-22,-27,-22,-29,-16,-39,-14,-36,-7,-58,-7,-54,-14,-64,-15],metal)
     L([-69,-22,-28,-22],cap,2)
     for(let j=0;j<13;j++)D(32+j*2,2-5*Math.sin(j*.23),4,3,j%2?'#454545':'#353536',ink)
     }else{
     courses(-15,-49,29,2);B(-19,-69,38,6,shade)
     B(-32,-5,64,7,stone);fire(0,-6)
     bar(-23,-33,22,-33,2,metal);L([0,-33,0,-26],ink,2)
     D(0,-21,10,6,metal,ink);B(-11,-27,22,3,shade)}
     }
     c.restore()
    }
  })();
  const art_lanes = (() => {
    return (c,paths,screen,k,G,foot,kinds)=>{
    let main=[[0],[1,2,6,10],[0,1,3,7,8,9,11],[0,2,12,16,18,20],[0,1,6,10,15,16,17]][k]
    let [edge,kerb,face,minor]=[
    ['#644b36','#ba9970','#b89873','#ad865d'],
    ['#46493d','#a89e7e','#958b6d','#847a5f'],
    ['#49483f','#b9b397','#a09d88','#8f8a74'],
    ['#443833','#ae8d72','#927c68','#826b5b'],
    ['#393741','#aaa2ab','#847f8d','#716d79']][k]
    let routes=k===0?G.prepareRoadPaint(paths,foot,kinds).wide.map(p=>p.points):paths.map((r,i)=>k===1&&i===10?r.slice(0,4):r)
    if(!k)G.drawRoads(c,paths,screen,foot,kinds)
    const o=screen({x:0,y:0}),x=screen({x:1,y:0}),y=screen({x:0,y:1})
    c.save();c.transform(x.x-o.x,x.y-o.y,y.x-o.x,y.y-o.y,o.x,o.y)
    c.lineJoin=c.lineCap='round'
    function trace(r){
     c.moveTo(r[0].x,r[0].y)
     for(let j=1;j<r.length-1;j++){
     let p=r[j],at=q=>{let u=q.x-p.x,v=q.y-p.y,a=Math.min(.39,95/(Math.hypot(u,v)||1));return[p.x+u*a,p.y+v*a]}
     if(!k||k===1&&p.x===710||k===1&&p.x===910){c.lineTo(p.x,p.y);continue}
     c.lineTo(...at(r[j-1]));c.quadraticCurveTo(p.x,p.y,...at(r[j+1]))
     }
     c.lineTo(r.at(-1).x,r.at(-1).y)
    }
    function stroke(big,w,col){c.beginPath();routes.forEach((r,i)=>{if(main.includes(i)===big&&r.length>1)trace(r)});c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    for(let [inset,col] of [[0,edge+'b5'],[4,kerb],[12,edge],[15,face]]){
     stroke(false,54-inset,inset===15?minor:col)
     stroke(true,(k===0?88:k===1?76:84)-inset,col)
    }
    // Small, staggered stone courses over a continuous bed. No transverse tile cuts.
    if(typeof document==='undefined'||!document.createElement||!c.createPattern){c.restore();return}
    let t=document.createElement('canvas');t.width=120;t.height=72
    let a=t.getContext('2d')
    for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
     let u=i*30+(j%2)*15,v=j*18
     a.fillStyle=['#fff4cf11','#3832220a','#ffe8bb08','#fff1c512'][(i+5+j*3)%4];a.fillRect(u,v,30,18)
     a.fillStyle='#352b2244';a.fillRect(u,v,30,1.5);a.fillRect(u,v,1.35,18)
     a.fillStyle='#ffedc747';a.fillRect(u+1,v+1.6,29,1.35)
    }
    let pat=c.createPattern(t,'repeat')
    stroke(false,39,pat);stroke(true,k===0?73:k===1?61:69,pat)
    c.restore()
    }
  })();
  // Ogre-quality craft across the existing catalog: organic contours and worn
  // material joins, with deliberate mineral, weapon and fortification edges retained.
  const organicContours = new Set([
    'grass',
    'wet-grass',
    'bush',
    'marsh-bush',
    'wildflowers',
    'fruit-tree',
    'sapling',
    'reeds',
    'cattails',
    'mangrove',
    'pine-sapling',
    'alpine-scrub',
    'heather',
    'dry-scrub',
    'dead-shrub',
    'pioneer-grasses',
    'pioneer-brush',
    'regrowth-birch',
    'regrowth-willow',
    'battlefield-poppies',
    'pup-nest',
    'reed-nest',
    'mud-nest',
    'animal-pen',
    'pasture-sheep',
    'poultry-yard',
    'hay-rick',
    'garden',
    'furrow-plot',
    'mire-pool',
    'wallow',
    'roost',
    'hatchery',
    'egg-cradle',
  ]);
  const wornContours = new Set([
    'stump',
    'fallen-log',
    'driftwood',
    'dead-tree',
    'charred-stump',
    'burned-log',
    'woodpile',
    'stacked-lumber',
    'crate',
    'barrel',
    'cart',
    'broken-cart',
    'ore-cart',
    'well',
    'coffin',
    'grave-marker',
    'root-table',
    'drift-seat',
    'stone-seat',
    'sleep-roll',
    'bunk',
    'rider-bunk',
    'ridge-bed',
    'thorn-bed',
    'crag-rest',
    'estate-rug',
    'estate-lounge',
    'ridge-supper',
    'ridge-game-corner',
    'ridge-study',
    'laundry',
    'ration',
    'stolen-goods',
    'supply-stack',
    'feed-crate',
    'feed-trough',
    'feeding-trough',
    'fish-rack',
    'fishing-net',
    'drying-rack',
    'lean-to',
    'market',
    'field-kitchen',
    'command-tent',
    'scribe-desk',
    'scroll-stack',
    'caretaker-table',
    'direwolf-kennel',
    'rider-tack-rack',
    'caravan-loading-bay',
    'ore-sorting-bay',
    'heated-drying-shed',
    'heated-washhouse',
    'handler-station',
    'flight-harness-station',
  ]);
  const buildingContours = new Set([
    'vale-cottage',
    'vale-workshop',
    'march-stilt-house',
    'march-boathouse',
    'highland-stone-house',
    'highland-smithy',
    'frontier-patched-house',
    'frontier-workshop',
    'crown-ash-house',
    'crown-forgehouse',
  ]);
  // A deliberately small inhabited roofline, using THREE existing Crownwatch
  // houses. No settlement props, collision radii, road routes or save IDs move.
  const crownUpperResidenceIds = new Set([
    'settlement-major-0', 'settlement-major-3', 'settlement-major-7',
  ]);
  function contourRadius(e) {
    if (organicContours.has(e.structure)) return 3.5;
    if (wornContours.has(e.structure)) return 2.8;
    if (buildingContours.has(e.structure)) return 2.2;
    if (!e.structure && e.renderKind === 'prop' && /🌲|🌳/.test(e.icon || '')) return 2.5;
    if (['rest', 'minor', 'supplier', 'recruiter', 'quests'].includes(e.kind)) return 2.2;
    return 0;
  }
  function allyBodyKind(e) {
    return e?.type === 'archer' ? 'goblin-archer' : e?.class || e?.type || 'worker';
  }
  function barracksVisualState(e) {
    return Number.isFinite(e?.progress) && e.progress < 4
      ? 'construction'
      : e?.full
        ? 'full'
        : 'basic';
  }
  // World-space artwork proportion is presentation-only, shared by procedural
  // fallbacks and registered sprites. Never change gameplay/interaction reach here.
  const mountedPatrolScale = 0.8;
  // Presentation only. Keep the outbound NPC as the sole travel and arrival anchor.
  const caravanScenery = [
    { id: 'ironroot-pack-1', x: 3100, y: 347 },
    { id: 'ironroot-pack-2', x: 3140, y: 210 },
  ].map(p => ({ ...p, structure: 'pack-camel', decorative: true, r: 0 }));

  function featureScale(e) {
    if (!e || e.interactionOnly) return 1;
    const type = e.renderKind;
    const structure = String(e.structure || '').toLowerCase();
    if ((e.kind === 'transport' && e.icon === '🐫') || structure === 'pack-camel')
      return 1.35 * 0.8;
    if (type === 'building') return 1.35;
    if (type === 'npc' && e.kind === 'rest') return 1.4;
    if (['transport', 'dungeon', 'mini'].includes(e.kind)) return 1.35;
    if (
      type === 'npc' &&
      e.kind === 'landmark' &&
      /orchard|den|lair|cave|gate|fort|tower|shrine|watch|ruin|treasury|vault|crypt|mine/.test(
        String(e.id || '') + ' ' + String(e.name || ''),
      )
    )
      return /orchard/.test(String(e.id || '') + ' ' + String(e.name || '')) ? 1.3 : 1.35;
    if (type !== 'prop') return 1;
    if (String(e.id || '').startsWith('forest-') && /🌲|🌳/.test(e.icon || '')) return 1.3;
    if (structure === 'mangrove' || /(?:^|[-_])(tree|sapling|pine)(?:$|[-_])/.test(structure))
      return 1.3;
    if (
      /cottage|house|workshop|boathouse|smithy|forgehouse|watchhouse|lean-to|longhouse|dwelling|hut|cabin/.test(
        structure,
      )
    )
      return 1.4;
    if (
      /watchpost|watchtower|fortress|stronghold|command-post|barracks|checkpoint|stockade|shrine|altar|monument|gatehouse|ash-den|wolf-den|roost|lair|treasury|vault|cellar/.test(
        structure,
      ) ||
      /(?:^|[-_])(fort|gate|watch|redoubt|aerie|den|keep|prison)(?:$|[-_])/.test(structure) ||
      /citadel-|dragon-logistics|command-tent|occupation-administration|military-command|goblin-road-camp|goblin-orchard-camp|archer-drill-camp/.test(
        structure,
      )
    )
      return 1.35;
    return 1;
  }
  // A larger original-master export is required before an existing registered
  // sprite can use the world-size increase. Low-resolution runtime PNGs must
  // never be stretched to impersonate a high-density replacement.
  // Lighting must address the actual glass already painted on a fixture.
  // All coordinates below belong to existing procedural building/prop art;
  // renderers supply only the projected world point. No save fields or
  // nighttime-only surrogate windows are needed.
  // One observation-only source of truth for the visible glass in each fixture.
  // This describes where an already-painted lamp is, NOT an actor or save flag.
  // No free-floating light sources are fabricated for unlit service characters.
  function lightingFixtures(e, point, projectionScale = 1, region = 0) {
    const lights = e.portArt === 'quaylight' ? [[14,-41,63,.38]]
      : e.portArt === 'beacon' ? [[0,-128,76,.43],[0,-128,24,.58]]
      : e.portArt === 'textile' ? [[-43,-42,45,.32],[52,-42,45,.32]] : null;
    if (lights) return lights.map(([dx,dy,radius,alpha],i) => ({
      x: point.x + dx * projectionScale, y: point.y + dy * projectionScale,
      id: e.id + i, fixture: 'glass', radius: radius * projectionScale, alpha
    }));
    if (!e || !point || e.interactionOnly) return [];
    const structure = String(e.structure || '');
    const kind = String(e.kind || '');
    let sites = [];
    let visualScale = 1;
    // Existing watermill facade houses this lamp; no independent light actor.
    if (region===0 && e.treasury && e.treasuryBoss==='thorn') {
      visualScale=featureScale(e);
      sites=[{x:-35,y:-18,role:'workshop',radius:68,alpha:.20}];
    } else if (region === 0 && e.greenwoodFacility === 'thorn-lodge')
      sites = [{ x: 40, y: -25, role: 'home', radius: 60, alpha: 0.2 }];
    else if (region === 0 && e.greenwoodFacility === 'mill')
      sites = [{ x: -8, y: -48, role: 'mill', radius: 60, alpha: 0.19 }];
    else if (structure === 'crown-bathhouse')
      sites = [{ x: 0, y: -20, role: 'public-bath', radius: 68, alpha: 0.18 }];
    else if (structure === 'roadside-lantern')
      sites = [{ x: 0, y: -42, role: 'street', radius: 80, alpha: 0.25 }];
    else if (structure === 'grave-lamp')
      sites = [{ x: 0, y: -22, role: 'grave', radius: 66, alpha: 0.17 }];
    else if (kind === 'rest') {
      visualScale = featureScale({ ...e, renderKind: 'npc' });
      sites =
        region === 0
          ? [{ x: -25, y: -12, role: 'refuge', radius: 84, alpha: 0.27 }]
          : // Outside Greenwood, keep the historic dedicated entrance lantern.
            [{ x: -27, y: -9.5, role: 'refuge', radius: 76, alpha: 0.23 }];
    } else if (region === 3 && structure === 'frontier-patched-house') {
      sites=[{ x:-6, y:-15, role:'home', radius:57, alpha:.22, lit:frontierSeed(e)%4!==0 }];
    } else if (structure === 'vale-cottage' || structure === 'vale-workshop') {
      visualScale = featureScale({ ...e, renderKind: 'prop' });
      if (structure === 'vale-cottage') {
        // A sleeping village needs darkness between pools of practical light.
        // The same saved id gets the same unlit/lit presentation every visit.
        let hash = 2166136261;
        for (const ch of String(e.id || e.structure))
          hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
        sites = [{ x: -25, y: -12, role: 'home', radius: 48, alpha: 0.13, lit: hash % 3 === 0 }];
      } else sites = [{ x: 27, y: -12, role: 'workshop', radius: 55, alpha: 0.16 }];
    } else if (['quests', 'supplier', 'recruiter'].includes(kind)) {
      sites = [{ x: 29, y: -20, role: 'stall', radius: 62, alpha: 0.2 }];
    } else if (kind === 'transport' && !['⛵', '🐫', '🐉'].includes(e.icon)) {
      // The wagon painter carries this physical lantern at craftAt(-58,3,.4).
      visualScale = featureScale({ ...e, renderKind: 'npc' });
      sites = [{ x: -58, y: -3.8, role: 'wagon', radius: 62, alpha: 0.17 }];
    } else if (kind === 'barracks' && Number(e.progress) >= 4 && e.full === true) {
      visualScale = featureScale({ ...e, renderKind: 'building' });
      sites = [{ x: -59, y: -8.6, role: 'camp', radius: 60, alpha: 0.17 }];
    }
    if (!sites.length) return [];
    if (Number.isFinite(e.visualScale) && e.visualScale > 0 && visualScale > 1)
      visualScale = e.visualScale;
    return sites.map((site, i) => ({
      x: point.x + site.x * visualScale * projectionScale,
      y: point.y + site.y * visualScale * projectionScale,
      kind: 'lantern',
      fixture: 'glass',
      role: site.role,
      lit: site.lit !== false,
      radius: site.radius,
      alpha: site.alpha,
      scale: visualScale * (site.role === 'camp' ? 0.45 : site.role === 'wagon' ? 0.4 : 1),
      id: String(e.id || kind || structure) + ':glass-' + i,
    }));
  }

  function assetSafeScale(e, entry) {
    const target = featureScale(e);
    if (target <= 1 || !entry) return target;
    const density = target >= 1.35 ? 4.25 : 4;
    const width = Number(entry.width);
    const height = Number(entry.height);
    const logicalWidth = Number(entry.displayWidth) || width;
    const logicalHeight = Number(entry.displayHeight) || height;
    if (!Number.isFinite(width) || !Number.isFinite(height)) return 1;
    if (!Number.isFinite(logicalWidth) || !Number.isFinite(logicalHeight)) return 1;
    if (width < Math.ceil(logicalWidth * density)) return 1;
    if (height < Math.ceil(logicalHeight * density)) return 1;
    return target;
  }
  // Each animal takes short steps then pauses near its authored home. This is
  // read-only presentation: no targetable actors, hit points or combat randomness.
  function ambientAnimalPose(e, index, seconds = 0) {
    const cfg = R.ambientLife?.[e.structure || e.id];
    if (!cfg) return { x: 0, y: 0, facing: 1, walking: false };
    let seed = 2166136261;
    for (const ch of String(e.id || e.structure) + ':' + index)
      seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
    const time = Math.max(0, seconds) + (seed % 2000) / 100,
      period = cfg.walk + cfg.rest,
      step = Math.floor(time / period),
      progress = Math.min(1, (time % period) / cfg.walk),
      point = (n) => ({
        x: Math.cos(seed * 0.001 + n * 2.39996) * cfg.radius,
        y: Math.sin(seed * 0.0017 + n * 2.39996) * cfg.radius,
      }),
      from = point(step),
      to = point(step + 1),
      x = from.x + (to.x - from.x) * progress,
      y = from.y + (to.y - from.y) * progress;
    return {
      // Compress only inward travel so independently turning sheep do not intersect.
      x: e.structure === 'pasture-sheep' && (index ? x < y : x > y)
        ? 2 * Math.tanh((x - y) * 0.38)
        : (x - y) * 0.76,
      y: (x + y) * 0.27,
      facing: to.x - from.x - (to.y - from.y) < 0 ? -1 : 1,
      walking: progress < 1,
    };
  }
  // Fresh epicormic shoots on surviving burned trunks, including retained raster bodies.
  // Fixed positions derive from identity; no animation or simulation fields.
  function frontierTreeShoots(ctx, e, p, region = 0, raster = false) {
    if (
      region !== 3 ||
      e.renderKind !== 'prop' ||
      !(e.structure === 'dead-tree' || (!e.structure && /🌲|🌳/.test(e.icon || '')))
    )
      return;
    const scale = Number.isFinite(e.visualScale) && e.visualScale > 0 ? e.visualScale : 1;
    const seed = String(e.id || 'tree')
      .split('')
      .reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    const shoot = (x, y, side, size) => {
      ctx.strokeStyle = '#6f8050';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + side * 3, y - 4, x + side * 2, y - 9);
      ctx.stroke();
      for (let n = 0; n < 3; n++) {
        const px = x + side * (n % 2 ? 4 : 0),
          py = y - 3 - n * 2.7;
        ctx.fillStyle = n === 2 ? '#b2c481' : n === 1 ? '#91ad64' : '#718c50';
        ctx.beginPath();
        ctx.ellipse(px, py, 3.4 * size, 1.65 * size, side * (n % 2 ? -0.5 : 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    if (raster) {
      shoot(-10, -13, -1, 0.95);
      shoot(8, -10, 1, 0.85);
      if (seed % 3 !== 0) shoot(-2, 7, -1, 0.75);
    } else {
      shoot(-13, -25, -1, 1);
      shoot(14, -29, 1, 0.9);
      if (seed % 3 !== 0) shoot(3, 7, 1, 0.8);
    }
    ctx.restore();
  }
  // These room-specific variants are presentation data only. The worker bedding
  // beyond the guest wing and all unlisted uses retain their original drawings.
  const furnishedProps = {
    crypt: ['estate-hearth', 'estate-rug', 'estate-lounge', 'sleep-roll', 'game-table'],
    'supply-vale': ['reclamation-cradles', 'reclamation-bench', 'reclamation-ledger', 'goblin-cot'],
    'side-vale-cellars': ['goblin-cot', 'tool-basket', 'preserve-rack'],
    'side-highlands-signal': ['active-signal-beacon', 'ore-cart'],
    'side-frontier-shrine': ['scornfang-memoranda', 'training-dummy', 'field-kitchen'],
    'side-crown-foundry': [
      'crown-foundry-forming',
      'crown-foundry-finishing',
      'crown-foundry-cooling-rack',
    ],
    'side-march-watchhouse': ['shell-hoard', 'reed-nest'],
    frontier: ['training-dummy', 'field-kitchen'],
    highlands: ['ore-cart', 'bone-pile'],
  };
  const marches = (() => {
    // Use native Canvas commands so Pixi's tracked painter sees exact bounds.
    // Only the fixed local art recipes below supply paths. Cache by silhouette.
    const shapes = new Map();
    function trace(ctx, d) {
      let ops = shapes.get(d);
      if (!ops) {
        const tokens = d.match(/[MLHVQZ]|-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi);
        ops = [];
        let x = 0,
          y = 0,
          j = 0;
        while (j < tokens.length) {
          const op = tokens[j++],
            cmd = op.toUpperCase(),
            rel = op !== cmd;
          if (cmd === 'Z') {
            ops.push(['closePath']);
            continue;
          }
          const u = rel ? x : 0,
            v = rel ? y : 0;
          if (cmd === 'Q') {
            const cx = u + Number(tokens[j++]),
              cy = v + Number(tokens[j++]);
            x = u + Number(tokens[j++]);
            y = v + Number(tokens[j++]);
            ops.push(['quadraticCurveTo', cx, cy, x, y]);
          } else {
            if (cmd !== 'V') x = u + Number(tokens[j++]);
            if (cmd !== 'H') y = v + Number(tokens[j++]);
            ops.push([cmd === 'M' ? 'moveTo' : 'lineTo', x, y]);
          }
        }
        if (shapes.size < 512) shapes.set(d, ops);
      }
      ctx.beginPath();
      for (const [op, ...args] of ops) ctx[op](...args);
    }
    const ink = '#25312d',
      tau = Math.PI * 2;
    const disk = (x, y, w, h, seed = 0, jitter = .1) => Array.from({
      length: 64
    }, (_, i) => {
      let a = tau * i / 64,
        d = 1 + jitter * (Math.sin(3 * a + seed) + .48 * Math.cos(7 * a - seed) + .35 * Math.sin(11 * a + seed));
      return {
        x: x + w * d * Math.cos(a),
        y: y + h * d * Math.sin(a)
      };
    });
    // Align earthworks with the authored defensive posts, never with live actors.
    const props = {
      "42": {
        "x": 2250,
        "y": 930
      },
      "43": {
        "x": 2320,
        "y": 930
      },
      "44": {
        "x": 1932.8527781341247,
        "y": 1373.2636298207894
      },
      "45": {
        "x": 1990,
        "y": 1310
      },
      "46": {
        "x": 2066.007790352787,
        "y": 1364.6708922103614
      },
      "47": {
        "x": 2175.1743371481684,
        "y": 1415.7557528611262
      },
      "48": {
        "x": 2126.915971899766,
        "y": 1492.3467082966426
      },
      "49": {
        "x": 2603.9196048864396,
        "y": 1162.3867961152255
      },
      "50": {
        "x": 2523.5833456657997,
        "y": 1082.481252118678
      },
      "51": {
        "x": 2370,
        "y": 1000
      },
      "148": {
        "x": 1795,
        "y": 1015
      },
      "149": {
        "x": 1870,
        "y": 975
      },
      "150": {
        "x": 2010,
        "y": 975
      },
      "151": {
        "x": 2085,
        "y": 1015
      },
      "152": {
        "x": 2147.604575995928,
        "y": 1308.186453967151
      },
      "153": {
        "x": 1980,
        "y": 1275
      },
      "154": {
        "x": 1900,
        "y": 1275
      },
      "160": {
        "x": 1035,
        "y": 1340
      },
      "161": {
        "x": 995,
        "y": 1440
      },
      "162": {
        "x": 920,
        "y": 1475
      },
      "163": {
        "x": 840,
        "y": 1475
      }
    };
    const soil = (poly, line, visible) => {
      for (let seq of [[160,161,162,163]]) {
        for (let j = 1; j < seq.length; j++) {
          let a = props[seq[j - 1]],
            b = props[seq[j]];
          if (!a || !b) continue;
          line(a, b, '#514b4666', 17);
          line(a, b, '#827b6877', 9);
          for (let m = 1; m < 9; m++) {
            let x = a.x + (b.x - a.x) * m / 10,
              y = a.y + (b.y - a.y) * m / 10;
            poly(disk(x, y, 9, 7, m), '#73644988');
          }
        }
      }
      let seed = 77,
        rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
      for (let i = 0; i < 485; i++) {
        let x = 70 + rnd() * 2770,
          y = 70 + rnd() * 2680,
          w = 22 + 75 * rnd(),
          h = w * (.27 + .63 * rnd());
        if (!visible({
          x,
          y
        })) continue;
        poly(disk(x, y, w, h, i, .17), ['#6f795f38', '#82735339', '#25312d28', '#70816a2e'][i % 4]);
        if (i % 3 === 1) poly(disk(x + 12, y - 5, w * .78, h * .65, i + 3, .13), '#78684b30');
        for (let j = 0; j < 6; j++) {
          let a = x + w * Math.sin(i * j) * .6,
            b = y + h * Math.cos(i + j) * .4;
          poly([{
            x: a,
            y: b
          }, {
            x: a + 4,
            y: b - 3
          }, {
            x: a + 8,
            y: b + j % 4
          }, {
            x: a + 3,
            y: b + 2
          }], j % 2 ? '#b8b18b67' : '#25312d58');
        }
      }
      for (let [x, y, w, h] of [[285, 1305, 105, 88], [490, 878, 87, 68], [890, 1320, 148, 115], [1915, 1110, 105, 170], [1000, 2350, 127, 92], [2060, 2660, 95, 74], [2180, 1100, 171, 145], [2640, 470, 106, 90], [1090, 660, 166, 82], [440, 2240, 100, 80]]) {
        poly(disk(x, y, w, h, x), '#73644976');
        poly(disk(x, y, w * .82, h * .72, y), '#827b6866');
        if (x === 890 || x === 1915) {
          poly(disk(x - 12, y, w * .72, h * .58, y), '#514b4699');
          poly(disk(x - 18, y, w * .56, h * .43, x), '#47736aaa');
        }
      }
    };
    const shallows = (poly, line, {
      x,
      y,
      r
    }) => {
      const band = (d, c, k) => poly(disk(x, y, r + d, r + d, x, k), c);
      band(17, '#73644988', .048);
      band(9, '#70816a', .028);
      band(0, '#315f6c', 0);
      band(-4, '#47736a', .009);
      band(-12, '#397783', .032);
      for (let i = 0; i < 7; i++) {
        let t = i * .92 + x,
          a = x + Math.cos(t) * (r - 10),
          b = y + Math.sin(t) * (r - 10);
        for (let j = 0; j < 4; j++) {
          let u = a + Math.sin(j * 4) * 13,
            v = b + Math.cos(j * 4) * 13;
          poly(disk(u, v, 5 + j, 5 + j, j), '#315f6c', 0);
          poly(disk(u - 2, v - 2, 5 + j, 5 + j, j), j % 2 ? '#70816a' : '#7b9670');
        }
        if (i % 2 === 0) for (let j = -6; j <= 6; j++) {
          let u = x + Math.cos(t + j * .017) * (r + 3),
            v = y + Math.sin(t + j * .017) * (r + 3),
            h = 9 + Math.sin(j * 3.8) * 5;
          line({
            x: u,
            y: v
          }, {
            x: u - h + j * .8,
            y: v - h - j * .8
          }, j % 3 ? '#7b9670' : '#b8b18b', 1.5);
        }
      }
    };
    // Stable art variants from the accepted review. Never index into a saved prop array.
    const ids = new Map(Object.entries({
      "forest-0-0": 0,
      "forest-0-6": 1,
      "forest-0-8": 2,
      "forest-0-26": 3,
      "forest-0-29": 4,
      "forest-0-31": 5,
      "forest-1-7": 6,
      "forest-1-23": 7,
      "forest-1-25": 8,
      "forest-1-27": 9,
      "forest-1-28": 10,
      "forest-1-33": 11,
      "forest-1-44": 12,
      "forest-2-0": 13,
      "forest-2-4": 14,
      "forest-2-6": 15,
      "forest-2-8": 16,
      "forest-2-10": 17,
      "forest-2-20": 18,
      "forest-2-22": 19,
      "forest-2-24": 20,
      "forest-2-25": 21,
      "forest-2-26": 22,
      "forest-2-27": 23,
      "forest-2-29": 24,
      "forest-2-36": 25,
      "forest-2-44": 26,
      "mini-wall-field-mire-3": 42,
      "mini-wall-field-mire-4": 43,
      "mini-wall-field-mire-8": 44,
      "mini-wall-field-mire-9": 45,
      "mini-wall-field-mire-10": 46,
      "mini-wall-field-mire-11": 47,
      "mini-wall-field-mire-12": 48,
      "mini-wall-field-mire-13": 49,
      "mini-wall-field-mire-15": 50,
      "mini-wall-field-mire-17": 51,
      "side-entrance-side-march-watchhouse-0": 52,
      "side-entrance-side-march-watchhouse-1": 53,
      "aesthetic-nature-13": 71,
      "aesthetic-nature-14": 72,
      "aesthetic-nature-15": 73,
      "aesthetic-nature-16": 74,
      "aesthetic-nature-17": 75,
      "aesthetic-nature-18": 76,
      "aesthetic-nature-19": 77,
      "aesthetic-nature-20": 78,
      "aesthetic-nature-21": 79,
      "aesthetic-nature-24": 80,
      "aesthetic-nature-25": 81,
      "aesthetic-nature-27": 82,
      "aesthetic-nature-28": 83,
      "aesthetic-nature-29": 84,
      "aesthetic-nature-30": 85,
      "aesthetic-nature-31": 86,
      "aesthetic-nature-32": 87,
      "aesthetic-nature-33": 88,
      "aesthetic-nature-36": 89,
      "aesthetic-nature-37": 90,
      "aesthetic-nature-38": 91,
      "aesthetic-nature-39": 92,
      "aesthetic-nature-42": 93,
      "aesthetic-nature-43": 94,
      "aesthetic-nature-44": 95,
      "aesthetic-nature-45": 96,
      "aesthetic-nature-46": 97,
      "aesthetic-nature-49": 98,
      "aesthetic-nature-50": 99,
      "aesthetic-nature-51": 100,
      "aesthetic-nature-52": 101,
      "aesthetic-nature-53": 102,
      "aesthetic-nature-54": 103,
      "aesthetic-nature-55": 104,
      "aesthetic-nature-57": 105,
      "aesthetic-nature-58": 106,
      "aesthetic-nature-59": 107,
      "aesthetic-nature-60": 108,
      "aesthetic-nature-61": 109,
      "aesthetic-nature-62": 110,
      "aesthetic-nature-63": 111,
      "aesthetic-nature-65": 112,
      "aesthetic-nature-66": 113,
      "aesthetic-nature-67": 114,
      "aesthetic-nature-68": 115,
      "aesthetic-nature-69": 116,
      "aesthetic-nature-70": 117,
      "aesthetic-nature-73": 118,
      "aesthetic-nature-74": 119,
      "aesthetic-nature-75": 120,
      "aesthetic-nature-76": 121,
      "aesthetic-nature-79": 122,
      "aesthetic-nature-80": 123,
      "aesthetic-nature-81": 124,
      "aesthetic-nature-82": 125,
      "aesthetic-nature-83": 126,
      "aesthetic-bank-86": 127,
      "world-life-habitat-13": 131,
      "stronghold-mire-nest-hold-wall-0": 148,
      "stronghold-mire-nest-hold-wall-1": 149,
      "stronghold-mire-nest-hold-wall-2": 150,
      "stronghold-mire-nest-hold-wall-3": 151,
      "stronghold-mire-nest-hold-wall-5": 152,
      "stronghold-mire-nest-hold-wall-6": 153,
      "stronghold-mire-nest-hold-wall-7": 154,
      "stronghold-reedbeast-wallow-hold-wall-4": 160,
      "stronghold-reedbeast-wallow-hold-wall-5": 161,
      "stronghold-reedbeast-wallow-hold-wall-6": 162,
      "stronghold-reedbeast-wallow-hold-wall-7": 163,
      "regional-handoff-2": 166,
      "stronghold-lantern-wraith-hold-prop-2": 355,
      "stronghold-lantern-wraith-hold-wall-2": 360,
      "stronghold-lantern-wraith-hold-wall-3": 361,
      "stronghold-lantern-wraith-hold-wall-6": 362,
      "stronghold-lantern-wraith-hold-quay-0": 363,
      "stronghold-lantern-wraith-hold-quay-1": 364
    }));
    for (let i = 0; i < 180; i++) ids.set('lantern-coast-' + i, 175 + i);
    const draw = (c, e, p) => {
      let i = ids.get(e.id),
        k = e.structure;
      if (e.id === 'mini-field-mire') k = 'gate';else if (e.id === 'night-site') k = 'watch';else if (e.id === 'mire-nests') k = 'bank';else if (e.renderKind !== 'prop' || i === undefined && !['mangrove', 'marsh-bush', 'cattails', 'driftwood'].includes(k) || e.furnishingZone || e.archiveArt || e.treasuryBoss) return false;
      if (e.icon === '🌲' || k === 'regrowth-willow') k = 'cypress';
      if (!['cypress', 'mangrove', 'marsh-bush', 'wet-grass', 'reeds', 'cattails', 'driftwood', 'palisade', 'gate', 'watch', 'bank', 'stonewall', 'lean-to', 'scroll-stack', 'shelf'].includes(k)) return false;
      c.save();
      c.translate(p.x, p.y + 8);
      c.lineJoin = c.lineCap = 'round';
      const path = (d, color, w = 1.25, edge = ink) => {
          trace(c, d);
          if (color) {
            c.fillStyle = color;
            c.fill();
          }
          if (w) {
            c.strokeStyle = edge;
            c.lineWidth = w;
            c.stroke();
          }
        },
        line = (d, color, w = 1) => path(d, null, w, color),
        oval = (x, y, w, h, color, edge = 0) => {
          c.beginPath();
          c.ellipse(x, y, w, h, 0, 0, tau);
          c.fillStyle = color;
          c.fill();
          if (edge) {
            c.lineWidth = edge;
            c.strokeStyle = ink;
            c.stroke();
          }
        },
        wood = '#856c4b',
        light = '#b8a078',
        leaf = '#638066',
        sun = '#80966d',
        shade = '#435e52';
      let v = (i || 0) % 5;
      if (k === 'mangrove' || k === 'cypress') {
        let tidal = k === 'mangrove';
        if (i === 9) c.scale(.72, .72);
        c.scale(i % 3 === 1 ? -.96 : 1, .88 + v * .045);
        oval(0, 6, 32, 8, '#18291e55');
        if (tidal) {
          // Crooked forks, overlapping roots and a low, spreading crown.
          oval(-6, 3, 29, 5, '#4e5040');
          for (const root of [
            'M-21 -31 Q-20 -9 -29 -2 L-37 0 M-24 -9 L-20 1',
            'M14 -22 Q17 -9 26 -4 L33 -3 M21 -8 L20 3',
            'M-5 -15 L-13 -4 L-21 4 M-13 -4 L-10 6',
            'M-3 -16 Q3 -3 11 2 L17 2 M4 -4 L2 6',
          ]) {
            line(root, ink, 3.9);
            line(root, '#845f47', 2);
          }
          path('M-16 5 L-8 -6 L-12 -23 L-27 -36 L-21 -37 L-8 -29 L-13 -53 L-8 -51 L-2 -28 L15 -37 L25 -49 L28 -45 L22 -34 L5 -22 L-1 -11 L-1 -1 L6 6 L-5 3 L-6 -3Z', '#806046');
          line('M-13 1 L-6 -7 L-9 -23 M-4 -18 L1 -24 L15 -34', '#ad8961', 1.4);
          line('M-34 2l9 1 M-18 7l15 1 M11 6l13 -2', '#788364', 1.6);
        } else {
          for (let j of [-29, -20, 18, 25, 31]) {
            let b = 6 + 4 * Math.sin(j);
            path('M' + j + ' ' + b + ' q2 -15 4 -' + (10 + j % 5) + ' l3 ' + (10 + j % 5) + 'Z', wood, 1);
          }
          path('M-19 7 Q-7 -1 -5 -38 L-24 -56 L-20 -56 L-4 -46 L-1 -83 L4 -83 L5 -53 L23 -65 L25 -62 L5 -43 Q6 -1 19 6 L8 5 L5 10 L-1 5 L-9 10 L-9 5Z', '#806e55');
          line('M-10 4 Q-2 -14 -2 -40 M1 -17 L5 5', light, 1.5);
          line('M-4 5 L0 -26 L2 -9', '#514b46', 1.4);
        }
        let crowns = tidal ? (v % 2
          ? [[-27,-35,.94],[21,-43,1.12],[-9,-50,1.26],[-4,-33,.82],[33,-31,.72]]
          : [[-26,-42,1.12],[12,-36,1.15],[-9,-53,1],[26,-46,.82],[-19,-30,.83]]) : [[-21, -54, .87], [19, -63, .86], [-8, -76, 1.06], [4, -87, .64]];
        for (let [a, b, s] of crowns) {
          c.save();
          c.translate(a, b + v % 3 * 2);
          c.scale(s, tidal ? s * .93 : s * .82);
          path('M-23 3 Q-24 -4 -16 -5 Q-13 -13 -4 -11 Q5 -17 12 -9 Q21 -10 21 -3 L26 2 Q21 8 12 6 Q8 11 -2 7 Q-11 10 -15 6 Q-21 7 -23 3Z', shade);
          path('M-22 2 Q-22 -4 -15 -4 Q-11 -12 -4 -10 Q6 -16 12 -8 Q19 -9 20 -2 L12 2 L6 0 L-3 4 L-8 2Z', leaf, 0);
          line('M-15 -4 Q-10 -12 -4 -9 Q5 -15 11 -8 M-9 -3 L-4 -5', sun, 2);
          if (!tidal && Math.abs(a) > 12) for (let j of [9, 13, 16]) line('M' + j + ' 5 q-2 8 0 ' + (9 + (j + v) % 6 * 2), '#92a48a', 1.4);
          c.restore();
        }
      } else if (k === 'marsh-bush') {
        oval(0, 5, 29, 6, '#25312d66');
        for (let [a, b, r] of [[-16, -8, -1], [12, -16, .75], [-3, -22, -.1], [5, -6, 1.2]]) {
          line('M0 5 L' + a + ' ' + b, light, 2);
          c.save();
          c.translate(a, b);
          c.rotate(r);
          let d = 'M0 3';
          for (let j = -4; j <= 4; j++) {
            let t = j * .31,
              l = 21 + 3 * Math.sin(j * 5 + v);
            d += ' L' + Math.sin(t) * l + ' ' + -Math.cos(t) * l + ' L' + Math.sin(t + .15) * 14 + ' ' + -Math.cos(t + .15) * 14;
          }
          path(d + 'Z', a < 0 ? leaf : sun, 1);
          for (let j = -2; j <= 2; j++) line('M0 1 L' + Math.sin(j * .53) * 16 + ' ' + -Math.cos(j * .53) * 16, shade, .9);
          c.restore();
        }
      } else if (['wet-grass', 'reeds', 'cattails'].includes(k)) {
        let low = k === 'wet-grass';
        c.scale(.86 + v * .04, low ? .53 : .95);
        oval(0, 4, 22, 4, '#25312d44');
        for (let j = -7; j <= 7; j++) {
          let a = j * 2.1,
            b = -(14 + Math.sin(j * 3.5 + v) * 8 + 9 * Math.cos(j * .2)),
            d = j * 1.6 + v;
          path('M' + a + ' 6 q0 -13 ' + d + ' ' + b + ' q' + (3 - d) + ' ' + (-b - 10) + ' 3 0Z', [sun, '#969359', leaf, '#aca673'][Math.abs(j) % 4], .65, shade);
        }
        if (k === 'cattails') for (let a of [-10, 2, 12]) {
          let h = -26 + Math.sin(a) * 6;
          line('M' + a + ' 5 l3 ' + h, light, 1.3);
          line('M' + (a + 3) + ' ' + (h + 3) + ' l1 -8', ink, 4);
          line('M' + (a + 3) + ' ' + (h + 3) + ' l1 -8', wood, 2.4);
        }
      } else if (k === 'driftwood') {
        c.scale(v % 2 ? -1 : 1, 1);
        oval(0, 4, 26, 4, '#25312d66');
        path('M-25 1 L-7 -3 L-15 -13 L-10 -11 L-2 -4 L13 -8 L20 -15 L18 -7 L27 -8 L17 -2 L3 0 L-12 6 L-24 6Z', '#927d61');
        line('M-22 2 L-6 0 L12 -6', light, 1.4);
        oval(-23, 3, 3, 3, '#675744', 1);
      } else if (k === 'palisade') {
        let wallow = i >= 160,
          nest = i >= 148 && !wallow,
          ang = {
            42: .34,
            43: .34,
            44: -.36,
            45: .24,
            46: .48,
            47: .52,
            48: -.15,
            49: .58,
            50: .58,
            51: .4,
            148: -.28,
            149: .27,
            150: .46,
            151: .46,
            152: .1,
            153: .35,
            154: .36,
            160: -.4,
            161: .24,
            162: .24,
            163: .2
          }[i] || 0;
        c.transform(1, ang, 0, 1, 0, 0);
        let w = wallow ? 31 : nest ? 31 : i === 51 ? 26 : 37,
          h = 46;
        oval(0, 5, w, 5, '#25312d55');
        for (let x = -w; x < w; x += 10) {
          let t = h + 3 * Math.sin(i + x) + (x === -w || x + 10 >= w ? 6 : 0);
          path('M' + x + ' 5 v-' + t + ' l4 -8 l5 8 v' + t + 'Z', x % 3 ? wood : '#756245');
          line('M' + (x + 2) + ' ' + (7 - t) + 'v' + (t - 5), light, 1);
        }
        for (let y of [-h * .68, -3]) {
          path('M-' + w + ' ' + y + ' h' + (w * 2 + 4) + 'v4 h-' + (w * 2 + 4) + 'Z', '#987d58', 1);
          for (let x of [-w + 5, w - 4]) line('M' + x + ' ' + (y - 2) + 'l3 8m0 -8l-3 8', '#c9b88a', 1.1);
        }
        if (wallow || nest) {
          for (let x = -w; x < w - 9; x += 10) {
            line('M'+x+' -31l10 26M'+x+' -5l10 -26', '#b8ae83', .9);
          }
        }
        if (!wallow && !nest) line('M-' + (w - 7) + ' -4 L' + (w - 5) + ' -25', '#6e593f', 4);
      } else if (k === 'gate') {
        c.transform(1,-0.355,0,1,0,0);
        for (let s of [-1, 1]) {
          c.save();
          c.scale(s, 1);
          for (let j = 0; j < 4; j++) {
            c.save();
            c.translate(43 + j * 9, -j * 2);
            path('M0 4V-23L4 -30L9 -23V4Z', wood);
            line('M2 -22V1', light);
            c.restore();
          }
          line('M40 -15L78 -23 M40 0L76 -8', ink, 5);
          line('M40 -15L78 -23 M40 0L76 -8', light, 2.5);
          path('M29 5V-50L35 -62L42 -51V5Z', wood);
          line('M32 -49V2', light, 2);
          line('M28 -42h15m-15 5h15m-15 30h15', light, 2);
          path('M42 -46L57 -40L52 -34L56 -27L42 -31Z', '#604969');
          art_insignia.profile(c,48,-36,.42);
          c.restore();
        }
        path('M-48 -47L44 -48L49 -38L-45 -37Z', wood);
        line('M-42 -45L41 -46', light, 2);
        path('M-15 -52L0 -59L15 -52L10 -36L0 -30L-10 -36Z', '#435e52');
        art_insignia.shield(c,(a,h)=>[a,-h],45,1);
      } else if (k === 'bank') {
        oval(0, 2, 36, 10, '#514b46');
        for (let j = 0; j < 3; j++) oval(j * 12 - 12, -5 + 3 * Math.cos(j), 6, 8, '#b8b18b', 1);
        for (let j = 0; j < 5; j++) line('M-29 ' + (j - 6) + ' Q-4 ' + (11 + j) + ' 29 ' + (j - 7), j % 2 ? light : wood, 2);
      } else if (k === 'stonewall' || k === 'watch') {
        // Broken courses share one receding axis. Expose the bed and end
        // face of each stone so the returns follow the breaks in the wall.
        const tower = k === 'watch';
        const masonry = (x, y, w, depth, j) => {
          const face = ['#788278', '#89917c', '#707e70'][j % 3];
          path('M'+x+' '+y+'l'+depth+' -5v-10l-'+depth+' 5Z', '#536558', 1);
          path('M'+x+' '+y+'h'+w+'v-10h-'+w+'Z', face, 1);
          path('M'+x+' '+(y-10)+'l'+depth+' -5h'+w+'l-'+depth+' 5Z', '#a2aa90', 1);
          path('M'+(x+w)+' '+y+'l'+depth+' -5v-10l-'+depth+' 5Z', '#56695d', 1);
          line('M'+(x+2)+' '+(y-9)+'h'+(w-4), '#bdbea2', .85);
        };
        oval(0, 2, 38, 8, '#25312d66');
        if (tower) {
          // A continuous plinth, paired jambs and a recessed lamp niche.
          c.transform(1, .19, 0, 1, -4, 1);
          path('M-27 0V-58H27V0Z', '#243831');
          for (let j=0;j<6;j++) {
            const open=j>0 && j<5;
            const widths=open?[17,20,17]:j?[13,27,14]:[18,18,18];
            let x=-27;
            for (const [i,w] of widths.entries()) {
              if (!open || i!==1) masonry(x,-10*j,w,9,j+i);
              x+=w;
            }
          }
          masonry(-30,-60,30,10,1);
          masonry(0,-60,30,10,0);
          masonry(-26,-70,13,9,2);
          masonry(12,-70,15,9,0);
          path('M-6 -51H7L11 -44H-10Z', '#526353');
          path('M-6 -43H7V-23H-6Z', '#c6aa69');
          line('M0 -43V-23M-8 -22H9M-7 -42H8', ink, 2);
          line('M-3 -39V-28', '#e7ddbf', 2);
          line('M-26 -57l7 4l-2 6l5 3', '#49584c', 1.6);
        } else {
          c.transform(1, v%2 ? .31 : -.31, 0, 1, -4, 3);
          const heights=v%2?[4,3,3,2]:[2,3,4,4];
          for (let j=0;j<4;j++) for(let a=0;a<4;a++) {
            if (j>=heights[a]) continue;
            const x=-32+16*a+(j%2 && a?4:0);
            masonry(x,-10*j,16+(j%2?(a===0?4:a===3?-4:0):0),8,j+a);
          }
          line('M-24 -15l5 3l-3 5l6 4', '#49584c', 1.4);
        }
      } else if (k === 'lean-to' || i === 166) {
        let desk = i === 166;
        for (let x of [-43, 42]) {
          line('M' + x + ' 3v-52', ink, 6);
          line('M' + x + ' 3v-52', wood, 4);
        }
        path('M-53 -39L-34 -66L36 -64L54 -38Q0 -31 -53 -39Z', desk ? '#687f69' : '#a18b61');
        line('M-49 -41L-33 -63L35 -62L50 -40', light, 2);
        for (let x of [-22, 0, 22]) line('M' + x + ' -63l' + x * .38 + ' 26', '#736449', 1);
        if (desk) {
          path('M-32 -16H31V-10H-32Z M-28 -10H-24V4H-28Z M22 -10H26V4H22Z', wood);
          for (let a of [-20, 5]) path('M' + a + ' -17l3 -7h16l-2 7Z', '#e7ddbf', 1);
        }
        if (i === 346) {
          path('M-38 -7V-1H4V-7Z M-34 -1V14H-30V-1Z M-3 -1V14H1V-1Z', wood);
          line('M-38 -6H4', light, 2);
        }
      } else if (k === 'shelf') {
        path('M-14 2V-31H14V2Z', wood);
        for (let y of [-27, -14]) {
          line('M-11 ' + y + 'h22', ink, 9);
          for (let x of [-8, -1, 6]) oval(x, y, 3, 3, '#e7ddbf', .6);
        }
      } else if (k === 'scroll-stack') {
        for (let y of [-3, -8, -13]) path('M-9 ' + y + 'l2 -5h18l-2 5Z', '#e7ddbf', 1);
      }
      c.restore();
      return true;
    };
    return {
      draw,
      soil,
      shallows
    };
  })();

  // Sunken Archive art is scoped to presentation copies. Keep both renderers
  // on the same drawing and placement code, including the three extra props.
  const archiveArt = (() => {
    'use strict';
    const ink = '#20262a',
      wood = '#785039',
      deep = '#483437',
      honey = '#b78049',
      oak = '#99673d',
      gold = '#e0b86c',
      brass = '#a68048',
      teal = '#2d666c',
      sea = '#71b0a6',
      paper = '#efdfb7',
      red = '#983f42',
      shadow = '#0d161963';
    function artist(c) {
      function form(f, s = ink, w = 1.6) {
        if (f) {
          c.fillStyle = f;
          c.fill();
        }
        if (s) {
          c.strokeStyle = s;
          c.lineWidth = w;
          c.stroke();
        }
      }
      function path(a) {
        c.beginPath();
        for (let i = 0; i < a.length; i += 2) c[i ? 'lineTo' : 'moveTo'](a[i], a[i + 1]);
      }
      function poly(a, ...z) {
        path(a);
        c.closePath();
        form(...z);
      }
      function l(a, s = ink, w = 1.4) {
        path(a);
        form(null, s, w);
      }
      function b(x, y, w, h, f, s = ink, d = 1.4, r = 1.4) {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        form(f, s, d);
      }
      function o(x, y, w, h, f, s = ink, d = 1.3) {
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, 7);
        form(f, s, d);
      }
      function bar(a, col, w = 3) {
        l(a, ink, w + 2);
        l(a, col, w);
      }
      function at(x, y, s, fn) {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        fn();
        c.restore();
      }
      function light(x, y, r) {
        let g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, '#ffcb6890');
        g.addColorStop(1, '#ffad3300');
        o(x, y, r, r, g, null);
      }
      function lamp(x, y) {
        light(x, y - 7, 30);
        b(x - 5, y - 14, 10, 14, brass);
        b(x - 3, y - 12, 6, 10, '#ffda7a', deep, 1);
        l([x, y - 10, x, y - 5], '#fff1c3', 2);
        poly([x - 7, y - 14, x, y - 20, x + 7, y - 14], teal);
        o(x, y - 20, 2, 2, gold);
      }
      function open(x, y) {
        b(x - 15, y - 11, 30, 13, red);
        for (let d of [-1, 1]) {
          poly(
            [
              x,
              y,
              x + 6 * d,
              y - 2,
              x + 13 * d,
              y - 1,
              x + 13 * d,
              y - 12,
              x + 6 * d,
              y - 13,
              x,
              y - 11,
            ],
            paper,
            deep,
            1,
          );
          for (let j = 4; j < 11; j += 2.6)
            l([x + 3 * d, y - j, x + 10 * d, y - j - 1], '#765744', 0.8);
        }
        l([x + 1, y - 1, x + 1, y + 4], red, 1.7);
      }
      function quill(x, y) {
        b(x - 4, y - 6, 8, 7, teal);
        poly(
          [
            x + 2,
            y - 11,
            x + 4,
            y - 20,
            x + 13,
            y - 27,
            x + 11,
            y - 17,
            x + 7,
            y - 15,
            x + 8,
            y - 14,
          ],
          paper,
          deep,
          1,
        );
        l([x, y - 5, x + 9, y - 21], brass, 1);
      }
      function tome(x, y, col, w = 22) {
        b(x, y - 6, w, 6, col, ink, 1);
        l([x + 4, y - 3, x + w - 2, y - 3], paper, 2);
      }
      function glass(x, y, col) {
        poly(
          [
            x - 2,
            y - 17,
            x + 2,
            y - 17,
            x + 2,
            y - 11,
            x + 6,
            y - 6,
            x + 5,
            y,
            x - 5,
            y,
            x - 6,
            y - 6,
            x - 2,
            y - 11,
          ],
          '#b9d9d5',
        );
        poly([x - 4, y - 7, x + 4, y - 7, x + 4, y - 2, x - 4, y - 2], col, null);
        l([x - 3, y - 8, x - 3, y - 5], '#fff6dc', 1.4);
        b(x - 3, y - 19, 6, 4, honey, ink, 0.8);
      }
      function desk(w) {
        for (let x of [-w + 3, w - 10]) {
          b(x, -22, 7, 25, wood);
          b(x - 1, -3, 9, 6, brass);
        }
        b(-w, -22, w * 2, 12, wood);
        b(-w - 2, -24, w * 2 + 4, 5, honey);
        poly([-w - 2, -24, -w + 5, -39, w - 5, -39, w + 2, -24], oak);
        l([-w, -23, w, -23], gold, 1);
        for (let x of [-w + 13, w - 13]) {
          b(x - 8, -18, 16, 7, oak, deep, 1);
          o(x, -14, 1.5, 1.5, gold);
        }
      }
      function shelf(w, n, seed, grand = false) {
        b(-w, -n * 19 - 8, w * 2, n * 19 + 10, deep);
        for (let j = 0; j < n; j++) {
          let y = -4 - j * 19;
          for (let x = -w + 5, i = 0; x < w - 7; i++) {
            let a = (i * 7 + j * 11 + seed * 3) % 13,
              h = 10 + (a % 6),
              v = 4 + (a % 4);
            if (x + v > w - 3) break;
            if ((i + j + seed) % 8 === 0 && x + 15 < w - 6) {
              tome(x, y, teal, 14);
              tome(x, y - 6, red, 13);
              x += 16;
              continue;
            }
            b(
              x,
              y - h,
              v,
              h,
              [red, '#ab9158', '#527c78', '#836557', '#967347', '#58717e', '#9e5650'][a % 7],
              ink,
              0.7,
              0.3,
            );
            l([x + 1, y - h + 3, x + v - 1, y - h + 3], gold, 0.9);
            if (i % 2) l([x + 1, y - 3, x + v - 1, y - 3], gold, 0.9);
            x += v + 0.5;
          }
          b(-w, y, w * 2, 4, oak, ink, 1);
        }
        for (let x of [-w, w - 5]) {
          b(x, -19 * n - 8, 5, n * 19 + 10, wood);
          b(x - 2, -4, 9, 7, brass);
        }
        let y = -19 * n - 8;
        b(-w - 3, y, 2 * w + 6, 6, honey);
        l([-w, y + 1, w, y + 1], gold);
        if (grand) {
          for (let u of [-w + 2, w - 2]) {
            l([u, -6, u, y + 6], brass, 2);
            b(u - 5, y + 4, 10, 6, brass);
            o(u, y - 4, 4, 4, gold);
          }
          poly([-w, y, -w + 7, y - 5, -10, y - 5, 0, y - 13, 10, y - 5, w - 7, y - 5, w, y], teal);
          poly([-5, y - 5, 0, y - 10, 5, y - 5, 0, y], gold, deep, 1);
        } else b(-8, y, 16, 5, gold, deep, 1);
      }
      function ripple(x, y, r) {
        for (let a of [-1, 1]) {
          l([x + a * r * 0.44, y + 3, x + a * r, y, x + a * r * 0.6, y - 2], '#abd9cd', 1.3);
          l([x + a * r * 0.37, y + 5, x + a * r * 0.7, y + 4], '#7aaba9', 1);
        }
      }
      function seat() {
        b(-17, -42, 34, 39, wood);
        b(-13, -38, 26, 27, teal);
        for (let x of [-16, 11]) {
          b(x, -23, 5, 26, oak);
          o(x + 2, -23, 3, 3, gold);
        }
        b(-15, -16, 30, 8, '#558e86');
        b(-12, -12, 24, 3, brass);
      }
      function lampstand() {
        b(-8, -2, 16, 5, '#4f6061');
        b(-3, -29, 6, 27, '#526566');
        b(-6, -30, 12, 5, brass);
        lamp(0, -30);
      }
      function prop(k, e) {
        const x = e.x,
          y = e.y;
        if (k !== 'water' && e.sceneRole !== 'submerged')
          o(1, 3, k === 'torch' ? 10 : k === 'scroll-stack' ? 20 : 34, 6, shadow, null);
        switch (k) {
          case 'shelf': {
            let wet = e.sceneRole === 'submerged',
              rich = y > 1080 && !wet;
            if (wet) {
              c.save();
              c.beginPath();
              c.rect(-45, -95, 90, 93);
              c.clip();
              c.translate(0, 16);
              c.rotate(0.095);
            }
            shelf(rich ? 39 : 40, rich ? 4 : 3, Math.floor(x / 10), rich);
            if (wet) {
              c.restore();
              b(-36, -10, 72, 12, '#38757899', null);
              ripple(0, 1, 47);
              l([-25, -1, 13, -1], '#99c5b7', 1.7);
            }
            break;
          }
          case 'scroll-stack':
            if (e.id === 'archive-ledger') {
              desk(26);
              b(-17, -48, 34, 25, deep);
              b(-16, -51, 32, 25, red, gold, 1.8);
              b(-13, -48, 26, 19, null, gold, 1);
              l([-9, -49, -9, -27], gold, 1);
              poly([1, -35, 8, -34, 10, -18, 5, -22, 2, -18], red);
              o(4, -36, 6, 6, gold, ink, 1);
              o(4, -36, 3, 3, red, deep, 0.7);
              l([-3, -44, 8, -44], paper, 1.6);
              break;
            }
            tome(-16, 1, teal, 28);
            tome(-13, -5, red);
            for (let i = 0; i < 2; i++) {
              let a = -9 + i * 5,
                m = -17 - i * 6;
              b(a, m, 23, 6, paper);
              o(a, m + 3, 3, 3, '#b89863');
              l([a + 9, m, a + 9, m + 6], red, 2);
            }
            break;
          case 'scribe-desk':
            if (e.dungeonDistrict === 'record-intake') {
              desk(49);
              for (let d of [-34, 31]) {
                b(d - 10, -31, 20, 6, deep);
                for (let i = 0; i < 3; i++) {
                  b(d - 8 + i, -34 - 3 * i, 16, 3, i === 2 ? paper : '#cdb280', wood, 0.75);
                }
                l([d, -41, d, -31], red, 2);
              }
              open(-5, -26);
              quill(15, -27);
              b(-15, -19, 30, 8, teal, brass, 1);
              l([-9, -15, 9, -15], gold, 1);
              break;
            }
            desk(39);
            if (e.sceneRole === 'alchemy') {
              for (let i of [-22, -7, 9]) glass(i, -29, i < 0 ? sea : '#e4ad53');
              lamp(25, -31);
            } else {
              open(-3, -27);
              quill(16, -27);
              lamp(-26, -30);
              if (e.sceneRole === 'fish-study') {
                tome(20, -26, teal, 15);
                tome(21, -32, red, 14);
              }
            }
            break;
          case 'workbench':
            desk(37);
            open(-4, -27);
            glass(-23, -29, sea);
            glass(13, -29, '#c28c39');
            glass(26, -26, '#599c8e');
            bar([-28, -40, -28, -63, 0, -63], brass, 2);
            o(-16, -54, 6, 7, '#b6d8c7');
            l([-16, -63, -16, -57], ink, 2);
            l([-16, -49, -16, -46, -23, -44], sea, 2);
            break;
          case 'drying-rack':
            for (let a of [-31, 31]) {
              b(a - 2, -49, 5, 51, oak);
              b(a - 6, -3, 13, 6, wood);
              o(a, -51, 3, 3, gold);
            }
            b(-37, -49, 74, 5, wood);
            b(-31, -10, 62, 4, wood);
            for (let j = 0; j < 3; j++) {
              let x = -27 + 19 * j,
                y = -42 + (j % 2) * 3;
              poly(
                [x, y, x + 16, y, x + 17, y + 24, x + 12, y + 23, x + 5, y + 26, x - 1, y + 24],
                j === 1 ? '#d3bb87' : paper,
                deep,
                1,
              );
              b(x + 5, y - 5, 4, 8, brass, ink, 0.8);
              b(x + 2, y + 5, 4, 5, j === 2 ? teal : red, null);
              for (let a = 0; a < 5; a++)
                l([x + (a < 2 ? 7 : 2), y + 6 + 3 * a, x + 14 - (a % 3), y + 6 + 3 * a], wood, 0.95);
            }
            break;
          case 'supply-stack':
            if (e.sceneRole === 'pump') {
              b(-23, -7, 46, 9, wood);
              b(-10, -35, 18, 29, teal);
              b(-12, -37, 22, 7, brass);
              bar([-4, -36, -4, -45, 20, -32, 27, -22], wood, 4);
              bar([-8, -24, -24, -24, -24, -17], brass, 5);
              b(-12, -13, 22, 6, brass);
              if (y > 1100) {
                l([-24, -16, -24, -5], '#91d6d8', 2);
                ripple(-23, -4, 13);
                ripple(0, 3, 34);
              }
            } else {
              b(-28, -25, 56, 25, wood);
              b(-30, -31, 60, 8, oak);
              for (let a of [-22, 15]) b(a, -31, 6, 31, '#526462');
              b(-10, -21, 20, 10, paper);
              l([-6, -16, 6, -16], wood);
              tome(-24, -30, teal);
              tome(-23, -36, red);
              glass(11, -30, sea);
            }
            break;
          case 'press':
            b(-27, -7, 54, 8, oak);
            for (let a of [-22, 17]) b(a, -47, 6, 44, wood);
            b(-27, -48, 54, 7, honey);
            b(-3, -58, 6, 40, brass);
            bar([-12, -56, 12, -56], wood, 3);
            for (let u = -40; u < -22; u += 4) l([-3, u + 2, 3, u], ink, 1);
            tome(-16, -7, red, 34);
            tome(-15, -13, teal, 33);
            b(-19, -24, 38, 6, oak);
            break;
          case 'water':
            if (e.x < 400) {
              c.save();
              c.rotate(0.08);
              b(-23, -17, 46, 20, wood);
              b(-26, -22, 52, 6, oak);
              for (let i of [-19, 12]) b(i, -22, 6, 25, '#526462');
              tome(-11, -22, red);
              tome(-14, -28, teal);
              c.restore();
              ripple(0, 3, 32);
              break;
            }

            c.rotate(-0.16);
            b(-12, -4, 24, 6, '#b79662', deep, 1);
            poly([-12, -4, -6, -12, 14, -10, 12, -3], paper, deep, 1);
            for (let j = 0; j < 3; j++) l([-5, -10 + j * 2, 8, -9 + j * 2], wood, 1);
            c.rotate(0.16);
            ripple(0, 1, 22);
            break;
          case 'driftwood':
            bar([-26, -4, 12, 1, 22, -5], wood, 5);
            bar([-10, -2, -16, -12], oak, 3);
            ripple(1, 2, 33);
            break;
          case 'stone-seat':
            seat();
            break;
          case 'sleep-roll':
            b(-31, -21, 62, 20, wood);
            for (let x of [-32, 27]) {
              b(x, -27, 6, 30, wood);
              o(x + 3, -28, 3, 3, gold);
            }
            b(-26, -24, 52, 15, teal);
            b(-26, -26, 14, 12, paper);
            l([16, -23, 16, -10], gold, 2);
            break;
          case 'fishing-net':
            bar([-20, 1, -20, -31], wood, 3);
            bar([13, 2, 13, -26], wood, 3);
            for (let i = 0; i < 6; i++) {
              l([-20 + i * 6, -30 + i, -17 + i * 6, -10 + i], brass, 1);
              l([-20, -30 + i * 4, 13, -25 + i * 4], brass, 1);
            }
            bar([7, 1, 28, -58], oak, 2);
            l([28, -58, 38, -25], paper, 1);
            o(38, -24, 2, 4, red);
            o(-17, -5, 11, 6, wood);
            o(-17, -8, 10, 4, '#496f6c');
            break;
          case 'rune':
            desk(23);
            tome(-18, -26, red, 19);
            tome(-16, -32, teal, 18);
            quill(9, -26);
            break;
          case 'torch':
            lampstand();
            break;
        }
      }
      function keeper(captive) {
        o(0, 4, 31, 7, shadow, null);
        poly(
          [
            -10, -56, -21, -48, -24, -26, -31, -4, -20, 0, -13, -4, -6, 1, 6, -1, 14, 2, 29, -4, 22,
            -34, 16, -49, 8, -56,
          ],
          '#244052',
        );
        poly([-11, -49, 11, -49, 18, -7, 5, -1, -6, -1, -17, -6], '#35626a');
        l([-13, -8, -4, -5, 5, -5, 16, -9], brass, 2);
        for (let d of [-1, 1]) {
          poly([d * 4, -50, d * 15, -48, d * 12, -31, d * 21, -8, d * 11, -4, d * 6, -21], '#28505c');
          l([d * 5, -44, d * 9, -24, d * 14, -6], gold, 1.4);
          poly([d * 14, -48, d * 20, -44, d * 27, -24, d * 20, -19, d * 11, -33], '#40747c');
          l([d * 17, -25, d * 25, -29], gold, 2);
        }
        poly([-19, -46, -11, -54, 9, -54, 20, -46, 12, -40, 0, -36, -13, -40], '#214352');
        l([-18, -46, 0, -36, 18, -46], gold, 1.6);
        o(0, -37, 4, 4, gold);
        o(0, -37, 2, 2, sea, null);
        poly(
          [-17, -52, -14, -68, -8, -77, 1, -83, 12, -76, 17, -65, 18, -50, 10, -45, -10, -45],
          '#254959',
        );
        poly(
          [-14, -53, -12, -66, -6, -72, 0, -76, 9, -71, 14, -59, 14, -51, 0, -46],
          '#162d39',
          '#c7ab6c',
          1.5,
        );
        poly(
          [-10, -62, -6, -68, 1, -69, 10, -64, 10, -54, 6, -48, 1, -45, -6, -48, -10, -54],
          '#a1c6bf',
        );
        poly([-9, -60, 0, -66, 10, -60, 9, -64, 1, -70, -7, -67], '#608787', null);
        for (let d of [-1, 1]) {
          l([d * 2, -58, d * 8, -60], ink, 2);
          o(d * 5, -56, 2.5, 2.7, ink, null);
          o(d * 5, -56, 1.15, 1.15, '#a9f6dc', null);
          l([d * 7, -53, d * 8, -51], '#4b827e', 1.1);
        }
        l([0, -56, -1, -53, 1, -53], '#48726e');
        l([-3, -50, 3, -50], ink, 1.2);
        l([0, -79, 0, -74], gold, 1.7);
        o(-21, -22, 4, 5, '#88b4b0');
        b(-29, -29, 19, 24, '#69393a', ink, 1.8);
        b(-26, -26, 14, 18, null, gold, 1);
        l([-26, -27, -26, -7], gold, 2);
        poly([-21, -17, -18, -21, -15, -17, -18, -13], gold, null);
        l([-26, -6, -13, -6], paper, 1);
        if (!captive) {
          bar([28, -65, 28, -1], brass, 3.2);
          bar([16, -9, 20, -4, 28, 0, 36, -5, 40, -11], '#93a8a0', 3);
          for (let d of [-1, 1]) poly([28 + 13 * d, -13, 28 + 14 * d, -5, 28 + 7 * d, -9], '#abbdb0');
          bar([19, -12, 37, -12], brass, 2);
          o(28, -64, 7, 8, gold);
          o(28, -64, 4, 5, '#66b6ae');
          o(27, -66, 1.7, 1.7, paper, null);
          l([20, -71, 28, -76, 36, -71], gold, 1.6);
        }
        o(captive ? 21 : 26, -23, 4, 5, '#94bab1');
        l([captive ? 19 : 24, -23, captive ? 23 : 28, -22], teal, 1.2);
      }
      function cage() {
        for (let d of [-1, 1]) {
          let x = d * 43;
          bar([x, 6, x, -83], '#58676a', 6);
          bar([d * 32, -87, d * 32, 8], '#45595e', 3);
          for (let y of [-85, -75, 1]) b(x - 5, y, 10, 6, brass);
          o(x, -90, 4, 5, gold);
        }
        poly([-47, -83, -37, -94, -18, -101, 0, -105, 18, -101, 37, -94, 47, -83], '#39565c');
        for (let x of [-30, -12, 12, 30]) l([x, -84, x * 0.45, -99], '#86a59e', 1.4);
        b(-47, -88, 94, 6, '#648184');
        for (let x of [-21, 21]) bar([x, -82, x, 9], '#728783', 2.6);
        poly([-47, 0, -31, 7, 31, 7, 47, 0, 47, 7, 32, 14, -32, 14, -47, 7], '#394b50');
        l([-46, 1, -30, 8, 30, 8, 46, 1], brass, 2);
        b(28, -42, 10, 13, gold);
        o(33, -37, 1.6, 2, ink, null);
        l([33, -37, 33, -33], ink, 1.7);
      }
      function neri(e) {
        const skin = '#e5b48b',
          hair = '#593927',
          blue = '#43657c',
          linen = '#e8dbb9';
        o(0, 4, 19, 4, shadow, null);
        for (let d of [-1, 1]) b(d * 8 - 4, -7, 9, 10, wood);
        poly([-10, -41, -15, -27, -19, -4, -7, 0, 7, 0, 19, -4, 13, -27, 11, -41], blue);
        l([-17, -6, -8, -3, 8, -3, 17, -6], sea, 2);
        for (let d of [-1, 1]) {
          poly([d * 10, -39, d * 15, -38, d * 19, -24, d * 12, -20, d * 8, -33], '#7e9dad');
          l([d * 12, -22, d * 18, -25], linen, 2);
        }
        poly([-8, -39, 8, -39, 8, -25, 12, -6, 0, -4, -12, -6, -8, -25], linen);
        b(-13, -26, 26, 4, wood);
        b(-4, -26, 8, 4, gold);
        b(-8, -18, 16, 8, '#c8b698', wood, 1);
        for (let i of [-5, 0, 5]) b(i - 1.6, -20, 3.2, 8, i === 0 ? red : teal, ink, 0.8);
        o(10, -64, 8, 8, hair);
        l([6, -68, 12, -69, 15, -64], oak, 1.6);
        o(0, -53, 14, 16, hair);
        b(-4, -43, 8, 7, skin);
        o(0, -51, 11.5, 13, skin);
        poly([-12, -52, -13, -60, -7, -66, 4, -68, 11, -63, 13, -52, 8, -54, 3, -60, -2, -56], hair);
        l([-10, -59, -4, -63, 4, -64], oak, 1.45);
        l([-12, -62, 11, -68], gold, 1.5);
        for (let d of [-1, 1]) {
          o(d * 5, -51, 1.9, 2.5, ink, null);
          o(d * 5 - 0.3, -52, 0.65, 0.7, paper, null);
          l([d * 3, -55, d * 7, -56], hair, 1.4);
          o(d * 7, -47, 2, 1.2, '#bb705b88', null);
        }
        l([-2, -44, 1, -43, 4, -45], '#984d48', 1.2);
        if (e.id === 'cage-archive') {
          for (let j = 0; j < 5; j++) o(-19 - j * 3, -18 + j * 4, 2.3, 3, brass, ink, 1);
          b(-38, -4, 11, 7, '#465054');
          b(-20, -24, 8, 6, brass);
        }
        if (e.bookRestoring) {
          at(2, -17, 1.1, () => open(0, 0));
          l([11, -27, 19, -36], wood, 2);
          l([11, -27, 8, -23], gold, 2);
        } else at(15, -18, 1.07, () => glass(0, 0, '#52b3b1'));
        for (let d of [-1, 1]) o(d * 15, -19, 3.7, 4.2, skin);
      }
      return { prop, cage, keeper, neri, poly, b, l };
    }
    const extras = [
      ['workbench', 1195, 530],
      ['press', 754, 339],
      ['shelf', 150, 565],
    ].map(([structure, x, y], j) => ({
      structure,
      x,
      y,
      decorative: true,
      r: 0,
      id: 'archive-detail-' + j,
    }));
    const moves = {
      '230,600': [273, 545],
      '360,1080': [322, 1141],
      '280,290': [231, 323],
      '900,570': [865, 532],
      '520,590': [140, 921],
      '280,450': [184, 413],
      '450,290': [455, 214],
      '620,450': [557, 395],
      '790,430': [755, 476],
      '668,487': [610, 322],
      '1190,700': [1327, 729],
      '1280,550': [1320, 454],
      '1100,645': [1090, 691],
      '1000,920': [803, 1012],
      '850,880': [1156, 886],
      '900,1000': [889, 992],
      '1130,890': [1177, 838],
      '1200,1000': [1221, 960],
      '1010,1150': [1010, 1270],
      '1300,1150': [1341, 1145],
      '1100,1310': [1160, 1344],
      '1290,1310': [1330, 1330],
      '490,1160': [448, 1160],
      '440,1045': [387, 980],
      '600,780': [571, 801],
    };
    function place(e) {
      if (e.structure === 'warm-brazier') return;
      const pair = moves[e.x + ',' + e.y];
      if (pair) [e.x, e.y] = pair;
      e.archiveArt = true;
    }
    function draw(c, e, p) {
      let isBoss =
          e.renderKind === 'enemy' &&
          e.family === 'archive' &&
          e.type === 'boss' &&
          e.form === 'normal',
        neri = e.id === 'cage-archive' || e.id === 'archive-restorer';
      if (!isBoss && !neri && !e.archiveArt && e.id !== 'archive-ledger') return false;
      c.save();
      c.translate(p.x, p.y);
      c.lineJoin = c.lineCap = 'round';
      const a = artist(c);
      if (isBoss) a.keeper(e.kind === 'keeper');
      else if (neri) a.neri(e);
      else a.prop(e.structure, e);
      c.restore();
      return true;
    }
    function cage(c, p) {
      c.save();
      c.translate(p.x, p.y);
      c.lineJoin = c.lineCap = 'round';
      artist(c).cage();
      c.restore();
    }
    function rim(c, S, edges) {
      c.save();
      c.lineJoin = 'round';
      const { poly, l } = artist(c);
      for (const [a, b] of edges) {
        let p = S(a),
          q = S(b),
          f = b.x < a.x || b.y > a.y,
          h = f ? 1 : a.y > 1300 && b.y > 1300 ? 1 : 27,
          base = f ? 14 : 0;
        let A = p.x,
          B = p.y - h,
          D = q.x,
          E = q.y - h;
        poly([A, B, D, E, D, q.y + base, A, p.y + base], f ? '#38474e' : '#40565a', '#26343a', 1);
        let n = Math.ceil(Math.abs(A - D) / 33);
        for (let j = 0; j < n; j++) {
          let t = j / n,
            x = A + (D - A) * t,
            y = B + (E - B) * t;
          l([x, y, x, y + (f ? 14 : 13)], '#23383a', 1.6);
          if (!f)
            l(
              [
                x + (D - A) / n / 2,
                y + 13 + (E - B) / n / 2,
                x + (D - A) / n / 2,
                y + 27 + (E - B) / n / 2,
              ],
              '#23383a',
              1.3,
            );
        }
        if (!f) l([A, B + 13, D, E + 13], '#293c41', 1.4);
        l([A, B, D, E], '#21363a', 7);
        l([A, B, D, E], '#8b9f93', 4);
        l([A, B - 2, D, E - 2], '#cec6a2', 1);
      }
      c.restore();
    }
    return { draw, place, cage, rim, extras };
  })();
  function archiveFloor(c, p, size) {
    c.save();
    c.transform(0.76, 0.27, -0.76, 0.27, p.x, p.y);
    c.beginPath();
    c.rect(0, 0, size, size);
    c.clip();
    const box = (x, y, w, h, f) => {
        c.fillStyle = f;
        c.fillRect(x, y, w, h);
      },
      line = (a, f, w = 1) => {
        c.beginPath();
        for (let i = 0; i < a.length; i += 2) i ? c.lineTo(a[i], a[i + 1]) : c.moveTo(a[i], a[i + 1]);
        c.strokeStyle = f;
        c.lineWidth = w;
        c.stroke();
      },
      disk = (x, y, w, h, f) => {
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, 7);
        c.fillStyle = f;
        c.fill();
      },
      edge = (x, y, w, h, f, n = 2) => {
        c.lineWidth = n;
        c.strokeStyle = f;
        c.strokeRect(x, y, w, h);
      };
    let state = 3526;
    const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
    function paving(x, y, w, h, b, d, t, wood = false) {
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      box(x, y, w, h, t);
      for (let j = 0; j * d < h; j++)
        for (let i = -1; i * b < w; i++) {
          let a = x + i * b + ((j % (wood ? 3 : 2)) * b) / (wood ? 3 : 2),
            u = y + j * d;
          box(a, u, b, d, rnd() < 0.5 ? '#ffdea30a' : '#0e101514');
          line([a + b, u, a, u, a, u + d], '#19131a76', 2);
          line([a + 2, u + d, a + 2, u + 2, a + b, u + 2], '#ffedc533', 1.4);
          if (wood) {
            for (let k of [5, b - 6]) disk(a + k, u + d / 2, 1.6, 1.6, '#2114129b');
            let m = a + 10 + rnd() * 38,
              n = u + 4 + rnd() * (d - 8);
            line([m, n, m + 23, n - 1, m + 57, n + 1, m + 75, n], '#30180c42', 1.2);
            if (rnd() < 0.3) disk(m + 38, n, 6, 1.6, '#4525176b');
          } else {
            if (rnd() < 0.09)
              line([a + 18, u, a + 27, u + 10, a + 23, u + 14, a + 38, u + 21], '#17111b61', 1.5);
            for (let k = 0; k < 3; k++)
              disk(
                a + 5 + rnd() * (b - 10),
                u + 5 + rnd() * (d - 10),
                1 + rnd() * 4,
                1.3,
                '#ffe9bf12',
              );
          }
        }
      c.restore();
    }
    function rug(x, y, w, h, f, g, t) {
      box(x + 2, y + 3, w, h, '#140d137a');
      for (let j = 4; j < h; j += 5) for (let k of [x - 6, x + w]) box(k, y + j, 6, 2, g);
      box(x, y, w, h, f);
      edge(x, y, w, h, '#241925', 3);
      edge(x + 5, y + 5, w - 10, h - 10, g, 3);
      edge(x + 13, y + 13, w - 26, h - 26, t, 2);
      for (let d of [10, w - 10])
        for (let i = 17; i < h - 10; i += 14)
          line(
            [
              x + d - 3,
              y + i,
              x + d,
              y + i - 4,
              x + d + 3,
              y + i,
              x + d,
              y + i + 4,
              x + d - 3,
              y + i,
            ],
            g,
            1.8,
          );
      for (let j = 17; j < h - 15; j += 6) box(x + 16, y + j, w - 32, 1, '#ffeabb14');
      for (let r of [1, 0.75, 0.25]) {
        let a = x + w / 2,
          b = y + h / 2,
          l = (w / 2 - 22) * r,
          k = (h / 2 - 20) * r;
        line([a - l, b, a, b - k, a + l, b, a, b + k, a - l, b], r === 0.75 ? t : g, 2.5);
      }
    }
    function trim(x, y, w, h) {
      edge(x, y, w, h, '#292128', 9);
      edge(x, y, w, h, '#b49465', 3);
      edge(x + 10, y + 10, w - 20, h - 20, '#ad9268', 1.8);
      for (let a of [x, x + w])
        for (let b of [y, y + h]) {
          box(a - 6, b - 6, 12, 12, '#2b2127');
          box(a - 4, b - 4, 8, 8, '#c4a477');
        }
    }
    function soot(x, y, w) {
      for (let i = 0; i < 8; i++) disk(x, y, w - (i * w) / 10, w - (i * w) / 10, '#110c1613');
    }
    paving(0, 0, size, size, 100, 53, '#536365');
    // Reading gallery and threshold
    paving(110, 513, 530, 475, 152, 24, '#75563e', true);
    trim(126, 528, 498, 442);
    rug(198, 194, 295, 174, '#23444b', '#c99557', '#468380');
    paving(1050, 216, 320, 570, 65, 65, '#74817a');
    trim(1064, 231, 289, 538);
    rug(1072, 475, 254, 140, '#36585b', '#d5b372', '#54867f');
    paving(804, 818, 421, 202, 134, 23, '#725240', true);
    rug(824, 840, 376, 163, '#69343b', '#c59659', '#9f6650');
    paving(966, 1075, 430, 322, 84, 52, '#485960');
    trim(980, 1090, 389, 280);
    for (let z of [1170, 1178, 1186]) {
      let k = z - 1170;
      line(
        [1175, 1102 + k, 1338 - k, 1227, 1175, 1352 - k, 1012 + k, 1227, 1175, 1102 + k],
        k === 8 ? '#bf995f99' : '#283c43',
        3,
      );
    }
    for (let x of [1020, 1334])
      for (let y of [1120, 1340]) {
        line([x - 16, y, x, y - 16, x + 16, y, x, y + 16, x - 16, y], '#c1a16c', 3);
      }
    // Bronze open codex inlay
    for (let d of [-1, 1]) {
      let sigil = [
        [-48, -33],
        [-10, -34],
        [0, -26],
        [0, 34],
        [-12, 27],
        [-48, 27],
        [-48, -33],
      ]
        .map(([a, b]) => [1175 + a * d + b, 1227 - a * d + b])
        .flat();
      line(sigil, '#c6a4689c', 3);
      for (let j = -15; j < 19; j += 10)
        line(
          [1175 - 36 * d + j, 1227 + 36 * d + j, 1175 - 15 * d + j, 1227 + 15 * d + j],
          '#c6a46880',
          2,
        );
    }
    // Timber duckboards near the drying stations
    for (let x of [554, 721]) {
      paving(x, 355, 146, 144, 146, 24, '#846348', true);
      edge(x, 355, 146, 144, '#433936', 5);
    }
    // Shallow, still water over the existing boards and stone. The outline
    // extends behind the perimeter clip on both sides, including the stacks.
    c.restore();
    c.save();
    c.translate(p.x, p.y);
    const shore = [
      [58, 317],
      [100, 291],
      [128, 289],
      [149, 282],
      [174, 282],
      [201, 288],
      [229, 288],
      [249, 300],
      [280, 302],
      [292, 308],
      [317, 308],
      [344, 310],
      [371, 308],
      [392, 309],
      [412, 321],
      [442, 331],
      [475, 347],
      [494, 356],
      [524, 356],
      [553, 369],
      [570, 369],
      [590, 381],
      [626, 388],
      [654, 405],
      [692, 413],
      [717, 426],
      [725, 449],
      [745, 466],
      [790, 473],
      [823, 479],
      [808, 482],
      [759, 500],
      [727, 518],
      [676, 533],
      [640, 549],
      [553, 585],
    ];
    // Distance into the shallows. Vary the transparent margin to let the
    // material underneath change gradually rather than tracing a raised lip.
    const path = (k) => {
      c.beginPath();
      for (let i = 0; i < shore.length; i++) {
        const [a, b] = shore[i],
          dx = a - 950,
          dy = b - 3 + Math.max(0, i - 15) * 4.2;
        const r = k * (0.8 + 0.23 * Math.sin(i * 0.9) + 0.15 * Math.cos(i * 2.1));
        c[i ? 'lineTo' : 'moveTo'](dx - (i > 28 ? 0.91 : 0.39) * r, dy + (i > 28 ? -0.32 : 0.82) * r);
      }
      c.lineTo(-940, 700);
      c.closePath();
    };
    for (let j = -4; j < 22; j++) {
      path(j * 3);
      c.fillStyle = j < 0 ? '#142f3820' : j === 0 ? '#41757852' : j < 6 ? '#427b802b' : '#28627323';
      c.fill();
    }
    path(0);
    c.clip();
    for (let j = 0; j < 136; j++) {
      let x = -830 + rnd() * 735,
        y = 295 + rnd() * 354,
        w = 4 + rnd() * 22;
      line(
        [x, y, x + w * 0.43, y - 0.65, x + w, y],
        j % 3 ? '#91d1ca55' : '#173c4a4a',
        0.75 + rnd() * 0.65,
      );
    }
    for (let j = 0; j < shore.length - 2; j++) {
      let [x, y] = shore[j];
      x -= 950;
      y += -3 + Math.max(0, j - 15) * 4.2;
      for (let i = 0; i < 3; i++) {
        let a = x - 7 + rnd() * 12,
          d = y + 3 + rnd() * 11;
        line(
          [a - 12, d, a - 6, d - 0.6, a + 2 + rnd() * 7, d],
          i === 0 ? '#c3e7d68a' : '#98cdc761',
          1,
        );
      }
    }
    c.restore();
  }
  const furnishedFloors = new Set([
    'crypt',
    'supply-vale',
    'side-vale-cellars',
    'side-highlands-signal',
    'side-frontier-shrine',
    'side-crown-foundry',
    'side-march-watchhouse',
  ]);
  function hasInteriorFloor(id) {
    return id === 'supply-march' || id === 'archive' || furnishedFloors.has(id);
  }
  // Shift only reviewed, nonblocking decorations on the renderer's
  // private copy. Both Canvas and Pixi depth-sort this copy.
  function furnishProp(visual, id) {
    if(id==='citadel' && /^decor-/.test(visual.id))
      visual.decorative=visual.structure!=='crown-ash-house';
    // Keep these details local to the readable furniture on both renderers.
    if (id === 'side-vale-cellars' && ['root-table', 'game-table'].includes(visual.structure))
      visual.orchardTable = true;
    if (id === 'frontier' && visual.id === 'frontier-layout-emberwatch-livelihood-2' && !visual.r)
      Object.assign(visual, { x: 780, y: 1460 });
    // Map the original v4 placement on the render copy, including already visited Greenwood.
    if (id === 'vale' && visual.id === 'greenwood-den-0' && visual.portArt === 'tent') {
      delete visual.portArt;
      visual.bivouac = 1;
      return;
    }
    if (id === 'supply-march') {
      if (visual.structure === 'bone-pile') return;
      visual.furnishingZone = id;
      visual.shoreItem = ['torch', 'fish-rack', 'fishing-net', 'drift-seat', 'boss-chest', 'mud-nest'].includes(visual.structure);
      if (visual.structure === 'torch') {
        const at = {250:[173,267],460:[492,112],675:[798,255],230:[243,585],620:[713,83]}[visual.x];
        if (at) [visual.x,visual.y] = at;
      }
      return;
    }
    if(id==='side-march-watchhouse'&&['reed-nest','shell-hoard','fish-rack','fishing-net','drift-seat','torch','pillar','mud-nest'].includes(visual.structure)){
      visual.furnishingZone=id;
      visual.shoreItem=!['reed-nest','shell-hoard'].includes(visual.structure);
      const xy={'fish-rack':[62,309],'fishing-net':[192,325],'drift-seat':[866,168],'shell-hoard':[712,103]};
      if(visual.structure==='reed-nest')[visual.x,visual.y]=visual.x===455?[168,554]:[324,916];
      if(visual.structure==='mud-nest')[visual.x,visual.y]=visual.x===210?[123,885]:[288,583];
      if (visual.structure === 'torch') {
        const at = {295:[438,601],760:[805,880],190:[285,93],665:[649,263]}[visual.x];
        if (at) [visual.x,visual.y] = at;
      }
      if(xy[visual.structure])[visual.x,visual.y]=xy[visual.structure];
      return;
    }
    if (!furnishedProps[id]?.includes(visual.structure)) return;
    if (id === 'crypt' && visual.structure === 'sleep-roll' && visual.x > 700) return;
    visual.furnishingZone = id;
    if (visual.r !== 0) return;
    const e = visual;

    if (id === 'side-vale-cellars' && e.structure === 'preserve-rack')
      Object.assign(e, { x: 381, y: 250 });
    if (e.structure === 'estate-rug') Object.assign(e, { x: 410, y: 1210 });
    if (e.structure === 'reclamation-ledger') Object.assign(e, { x: 799, y: 556 });
    if (e.structure === 'reclamation-cradles' && id === 'supply-vale' && e.x === 540)
      Object.assign(e, { x: 502, y: 244 });
    if (id === 'crypt' && e.structure === 'sleep-roll' && e.x === 240)
      Object.assign(e, { x: 248, y: 1128 });
  }
  function drawFurnishing(c, e, p, id) {
    const k = e.structure;

    c.save();
    c.translate(p.x, p.y);
    c.lineCap = c.lineJoin = 'round';
    const ink = '#242327',
      gold = '#d8ad65',
      wood = '#8d5b3a',
      oak = '#bc8652',
      dark = '#563b30',
      iron = '#495057',
      silver = '#a5aeab',
      paper = '#ebd7a5',
      red = '#8a3940',
      wine = '#672d42',
      slate = '#68636a';
    function paint(f, s = ink, w = 1.45) {
      if (f) {
        c.fillStyle = f;
        c.fill();
      }
      if (s) {
        c.strokeStyle = s;
        c.lineWidth = w;
        c.stroke();
      }
    }
    function path(a) {
      c.beginPath();
      for (let i = 0; i < a.length; i += 2) c[i ? 'lineTo' : 'moveTo'](a[i], a[i + 1]);
    }
    function poly(a, ...arg) {
      path(a);
      c.closePath();
      paint(...arg);
    }
    function l(a, f = ink, w = 1.2) {
      path(a);
      paint(null, f, w);
    }
    function b(x, y, w, h, f, r = 1, s = ink) {
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y, w, h, r);
      else c.rect(x, y, w, h);
      paint(f, s);
    }
    function o(x, y, w, h, f, s = ink, t = 1.2) {
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, 7);
      paint(f, s, t);
    }
    function bar(a, f = wood, w = 4) {
      l(a, ink, w + 2);
      l(a, f, w);
    }
    function beam(x, y, w, h, f = wood) {
      b(x, y, w, h, f);
      l([x + 1, y + 1, x + w - 1, y + 1], oak, 0.9);
    }
    function fire(x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      let g = c.createRadialGradient(0, -7, 0, 0, -7, 28);
      g.addColorStop(0, '#ffb44085');
      g.addColorStop(1, '#fa6c1000');
      o(0, -7, 28, 28, g, null);
      poly([-10, 0, -12, -13, -6, -9, -2, -24, 5, -12, 9, -16, 11, -4, 7, 1], '#e87438', '#a24e26');
      poly([-6, 0, -2, -14, 2, -5, 6, -9, 4, 1], '#ffda75', null);
      c.restore();
    }
    function table(w, h) {
      for (let x of [-w + 4, w - 9]) {
        beam(x, -h, 5, h + 6);
        b(x - 1, 1, 7, 4, iron);
      }
      beam(-w, -h, w * 2, 6);
      poly([-w, -h, -w + 6, -h - 12, w - 6, -h - 12, w, -h], oak);
      l([-w + 3, -h - 5, w - 3, -h - 5], wood);
    }
    function seal(x, y) {
      o(x, y, 2.4, 2.5, red, dark, 0.7);
      o(x, y - 0.4, 0.9, 1, gold, null);
    }
    function book(x, y) {
      b(x - 1, y, 24, 12, dark, 2);
      for (let i of [0, 11]) {
        let a = x + i;
        poly([a, y, a + 10, y - 2, a + 11, y + 9, a, y + 10], paper, dark, 0.85);
        for (let j of [2, 5, 7]) l([a + 2, y + j, a + 8, y + j - 1], '#8c6a46', 0.75);
      }
      seal(x + 19, y + 7);
    }
    if (k !== 'estate-rug') o(0, 4, 29, 5, '#130f1657', null);
    if (e.shoreItem) {
      const stone='#77918a',deep='#435e59',pale='#b9c8ac',reed='#c0a36b',bark='#795739',w="#3e6468";
      function plinth(x,y,r,h){
        const t=r*.36
        poly([x-r,y-h,x,y-h+t,x,y+t,x-r,y],stone);
        poly([x,y-h+t,x+r,y-h,x+r,y,x,y+t],deep);
        poly([x-r,y-h,x,y-h-t,x+r,y-h,x,y-h+t],pale);
        l([x-r+3,y-h+3,x-2,y-h+t+2],'#e4dcb2',1)
      }
      const shade=(r)=>o(0,1,r,r*.31,'#12242766',null);
      switch(k){
        case 'pillar':
          shade(28);plinth(0,0,23,7);
          plinth(0,-7,19,9);
          if(e.y===1010){
            poly([-8,-16,-8,-34,-5,-31,-1,-42,2,-30,7,-35,7,-16],bark);
            b(-9,-23,18,6,deep);l([-5,-29,-5,-25],reed,1.5);break;
          }
          beam(-7,-59,14,44,bark);b(-9,-22,18,6,deep)
          if(e.x===70){
            plinth(0,-52,14,7);plinth(0,-59,20,6);
          }else{
            bar([-2,-37,-22,-50],bark,5);bar([2,-37,20,-63],bark,5);
            const end=e.y===425?-18:-10;
            bar([end,-57-end*.355,e.y===185?141:183,-57-(e.y===185?141:183)*.355],bark,10);
            l([end,-59-end*.355,135,-107],reed,1.5)
            for(let u of [-12,10])l([u,-63-u*.355,u,-52-u*.355],deep,3)
          }
          for(let i=0;i<7;i++)o(-15+i*2,-5+i*.8,2.7,1.5,'#65764a',null)
          break;
        case 'torch':
          shade(17);plinth(0,0,14,6);beam(-3,-39,6,32,bark);
          b(-9,-46,18,22,deep);b(-6,-44,12,16,'#f1c26f');fire(0,-29,.63);
          for(let x of [-6,0,6])l([x,-44,x,-27],ink,1.35);
          poly([-13,-45,0,-55,13,-45],stone);b(-12,-46,24,3,deep);
          b(-10,-28,20,4,deep);o(0,-55,2.5,2.5,gold);break;
        case 'fish-rack':case 'fishing-net':{
          const net=k==='fishing-net';shade(38)
          for(let x of [-32,32]){
            bar([x,-3,x,-54],bark,6);bar([x-9,1,x+9,-6],bark,4)
            for(let i=0;i<3;i++)l([x-4,-48+i*2,x+4,-49+i*2],reed,1.6)
          }
          bar([-39,-50,39,-50],wood,5);
          if(net){
            for(let j=0;j<=9;j++){
              let x=-29+58*j/9,h=12*Math.sin(Math.PI*j/9)
              l([x,-48,x,-21+h],reed,1)
              o(x,-45+h*.3,2.4,2.6,j%2?pale:'#ce8a54')
            }
            for(let j=0;j<6;j++){let a=[];for(let i=0;i<=9;i++)a.push(-29+i*58/9,-44+j*4.6+(4+j*1.6)*Math.sin(Math.PI*i/9));l(a,j===5?reed:'#b8a782',j===5?2.5:1.2)}
          }else for(let x of [-22,-8,7,22]){
            let y=-32+3*Math.sin(x)
            l([x,-49,x,y],reed);
            poly([x,y-4,x-6,y-10,x+6,y-11],stone);o(x,y+6,5.4,12,'#9bada1');
            l([x-3,y,x-3,y+12],pale,2);l([x-4,y+10,x+4,y+8],deep);o(x+2,y+13,1,1,ink);
          }break}
        case 'drift-seat':
          shade(33);for(let x of [-23,22]){beam(x-3,-35,6,34,bark);bar([x,-14,x-7,3],wood,5)}
          b(-29,-34,58,12,wood);l([-26,-30,25,-30],reed)
          poly([-27,-17,29,-17,21,-9,-36,-9],'#b08a5c');b(-36,-10,57,5,bark);
          for(let x of [-23,21])o(x,-28,1.5,1.5,iron);break;
        case 'boss-chest': treasuryCoffer(c,1,true);break;
        case 'mud-nest':
          shade(33);o(0,-2,32,10,'#78593c');o(0,-6,28,8,'#554938');
          for(let i=0;i<12;i++){let a=i*.53,x=26*Math.sin(a),y=7*Math.cos(a)-5;l([x-7,y-2,x+6,y+2],i%2?reed:'#93815a',2)}
          for(let x of [-10,0,10])o(x,-8-4*Math.cos(x),5,6,'#baa881');break;
      }
      c.restore();return;
    }
    switch (k) {
      case 'estate-rug':
        for (let i = -4; i <= 4; i++) {
          for (let d of [-1, 1])
            l(
              [d * (85 - 13.5 * Math.abs(i)), i * 5, d * (91 - 13.5 * Math.abs(i)), i * 5],
              gold,
              1.6,
            );
        }
        for (let [r, f] of [
          [86, wine],
          [79, gold],
          [75, '#924858'],
          [63, '#542a40'],
        ])
          poly([-r, 0, 0, -r * 0.37, r, 0, 0, r * 0.37], f, ink, 0.9);
        for (let d of [-1, 1]) poly([d * 49, 0, d * 57, -4, d * 67, 0, d * 57, 4], gold, null);
        break;
      case 'estate-hearth':
        b(-34, -3, 68, 10, slate);
        b(-28, -48, 56, 46, '#77717a');
        b(-19, -33, 38, 32, '#27222a', 12);
        for (let d of [-1, 1]) {
          for (let j = 0; j < 4; j++)
            b(d * 23 - 5, -12 - 9 * j, 10, 10, j % 2 ? '#91858a' : '#a09690');
          b(d * 24 - 7, -5, 14, 9, slate);
          b(d * 21 - 4, -56, 8, 9, '#d8b574');
          o(d * 21, -58, 1.9, 4, '#ffc365', null);
        }
        l([-29, 2, 29, 2], '#b79f88', 1.6);
        for (let j = -2; j <= 2; j++) {
          c.save();
          c.translate(0, -16);
          c.rotate(j * 0.49);
          b(-5, -24, 10, 10, j === 0 ? gold : '#aba098');
          c.restore();
        }
        beam(-33, -48, 66, 7, dark);
        l([-31, -46, 31, -46], gold, 1.7);
        poly([-12, -49, -15, -64, 0, -70, 15, -64, 12, -49, 0, -44], wine, gold);
        poly([-8, -60, -4, -57, 0, -64, 4, -57, 8, -60, 6, -53, -6, -53], gold, null);
        fire(0, -6, 1);
        bar([-13, -4, 14, -4], dark, 3);
        for (let x of [-12, -4, 4, 12]) l([x, -9, x, -1], iron, 2);
        break;
      case 'estate-lounge':
        for (let x of [-27, 22]) beam(x, -6, 5, 13, dark);
        b(-32, -40, 64, 37, dark, 10);
        b(-29, -38, 58, 31, wine, 9, gold);
        for (let x of [-18, -6, 6, 18]) {
          l([x - 5, -33, x + 6, -22], '#9f5261');
          l([x + 6, -33, x - 5, -22], '#9f5261');
          o(x, -28, 1, 1, gold, null);
        }
        b(-32, -14, 64, 15, dark, 3);
        for (let x of [-24, 0]) b(x, -18, 24, 12, '#a5535e', 4);
        for (let x of [-30, 30]) {
          b(x - 6, -23, 12, 21, wine, 4);
          o(x, -20, 6, 4, '#b46862', gold);
        }
        l([-25, -3, 25, -3], gold, 1.5);
        for (let x of [-20, -10, 0, 10, 20]) o(x, -6, 1.1, 1, gold, null);
        poly([7, -20, 12, -34, 26, -29, 21, -17], '#315859', gold);
        break;
      case 'sleep-roll':
      case 'goblin-cot': {
        const rich = id === 'crypt';
        if (!rich) c.scale(0.84, 0.84);
        for (let x of [-35, 30]) {
          beam(x, -16, 5, 22, dark);
          o(x + 2, -17, 3.4, 3, rich ? gold : oak);
        }
        b(-35, -18, 70, 15, wood);
        poly([-34, -16, -28, -34, 39, -34, 34, -16], paper);
        poly([34, -16, 39, -34, 39, -21, 34, -3], dark);
        l([-31, -6, 30, -6], oak, 1.4);
        b(-29, -31, 18, 12, '#eee1bc', 5);
        l([-26, -29, -23, -27], gold, 0.85);
        poly([-14, -16, -7, -34, 39, -34, 34, -16, 34, -9, -14, -9], rich ? wine : '#50716a');
        l([-9, -10, -9, -16, -2, -33], rich ? gold : '#9bb690', 2);
        for (let x of [9, 19, 29]) l([x, -27, x - 3, -17], rich ? '#995065' : '#73938c');
        if (rich) {
          b(-38, -38, 7, 35, dark);
          b(-31, -48, 6, 16, dark);
          poly([-35, -36, -28, -46, -28, -32, -35, -14], wood);
          bar([-35, -36, -28, -46], gold, 2);
          for (let [x, y] of [
            [-35, -40],
            [-28, -49],
          ])
            o(x, y, 4, 4, gold);
        }
        break;
      }
      case 'game-table':
        table(33, 16);
        poly([-22, -17, -17, -28, 14, -28, 20, -17], '#344941', gold);
        for (let x of [-13, -6, 4, 10]) o(x, x < 0 ? -21 : -24, 2.2, 2, x < 0 ? paper : '#413437');
        b(22, -27, 5, 8, gold);
        break;
      case 'reclamation-cradles':
        if (id === 'supply-vale') c.scale(1.18, 1.18);
        b(-30, -12, 60, 15, wood);
        for (let x of [-26, 23]) beam(x, -27, 5, 31);
        poly([-20, -13, -17, -22, -6, -28, 14, -23, 19, -12], '#969290');
        l([-12, -16, -4, -22, 4, -17, 13, -19], '#59535b', 2);
        for (let x of [-17, 15]) l([x, -22, x + 1, 2], gold, 2);
        b(6, -11, 12, 10, paper);
        seal(14, -6);
        break;
      case 'reclamation-bench':
        table(37, 18);
        b(-29, -37, 15, 9, slate);
        b(-26, -44, 9, 8, '#aba197');
        b(-30, -47, 17, 4, '#c4b8a0');
        l([-24, -40, -20, -42, -17, -38], '#564842', 0.9);
        l([-26, -33, -15, -33], paper);
        b(-10, -27, 12, 6, paper);
        seal(-3, -24);
        bar([1, -23, 19, -37], wood, 2.5);
        bar([14, -41, 23, -32], iron, 5);
        bar([8, -22, 27, -30], silver, 1.9);
        break;
      case 'scornfang-memoranda':
        table(32, 17);
        b(-22, -41, 44, 15, dark);
        for (let i of [-17, -6, 5]) {
          b(i, -45, 11, 18, paper);
          for (let y of [-41, -38, -35]) l([i + 2, y, i + 8, y], '#8a7759', 0.7);
        }
        seal(10, -30);
        book(-16, -28);
        o(18, -23, 4, 4, iron);
        l([18, -24, 26, -40], paper);
        break;
      case 'reclamation-ledger':
        table(32, 17);
        book(-10, -29);
        b(-24, -29, 12, 7, red);
        b(-24, -34, 12, 5, wood);
        o(21, -24, 4, 4, iron);
        l([21, -25, 27, -43], paper);
        poly([22, -32, 23, -41, 31, -49, 29, -39], paper, dark, 0.8);
        break;
      case 'tool-basket':
        bar([-7, -10, -17, -38]);
        bar([-24, -36, -9, -41], silver, 4);
        bar([5, -10, 14, -35]);
        bar([7, -39, 21, -32], iron, 5);
        poly([-22, -16, 22, -16, 17, 4, -17, 4], wood);
        for (let y of [-12, -7, -2]) l([-17, y, 17, y], gold, 1.4);
        for (let x of [-12, 0, 12]) l([x, -16, x, 3], dark, 1.5);
        break;
      case 'preserve-rack':
        b(-30, -59, 60, 62, dark);
        for (let y of [-39, -20, -1]) {
          for (let j = 0; j < 4; j++) {
            let x = -21 + j * 14;
            b(x - 5, y - 14, 11, 14, ['#874639', '#b77c37', '#787e49', '#853444'][(j - y) % 4], 3);
            b(x - 5, y - 15, 11, 4, paper);
            l([x - 3, y - 9, x - 3, y - 6], '#ffdc8e', 1.5);
          }
          beam(-31, y, 62, 4);
        }
        beam(-32, -61, 64, 5);
        break;
      case 'active-signal-beacon':
        b(-27, -5, 54, 11, slate);
        b(-23, -14, 46, 10, '#848084');
        for (let d of [-1, 1]) {
          bar([d * 18, -13, d * 11, -35], iron, 5);
          l([d * 14, -16, 0, -31], gold, 2);
        }
        poly([-25, -44, -13, -29, 13, -29, 25, -44], iron);
        fire(0, -40, 1.5);
        for (let x of [-21, -10, 0, 10, 21]) bar([x, -47, x * 0.6, -31], iron, 2);
        bar([-25, -45, 25, -45], oak, 2);
        bar([-17, -31, 17, -31], gold, 2);
        break;
      case 'reed-nest':
      case 'shell-hoard':
        o(0, -1, 28, 9, '#594634');
        for (let j = 0; j < 14; j++) {
          let x = 30 * Math.sin(j * 0.45),
            y = -2 + 9 * Math.cos(j * 0.45);
          l([x - 4, y - 3, x + 6, y + 2], j % 2 ? gold : '#9c965d', 2);
        }
        if (k === 'reed-nest') {
          for (let x of [-10, 0, 11]) {
            let y = x === 0 ? -11 : -6;
            o(x, y, 6, 8, '#c3b888');
            for (let [dx, dy] of [
              [-2, -4],
              [2, -2],
              [0, 1],
            ])
              o(x + dx, y + dy, 0.9, 1, '#685c46', null);
          }
          for (let a of [-20, -10, 0, 10]) l([a, -4, a + 9, 2, a + 17, -2], gold, 2.2);
        } else
          for (let [x, y] of [
            [-15, -5],
            [12, -8],
            [0, -17],
            [1, 0],
          ]) {
            o(x, y, 9, 7, '#d6c7ae');
            for (let a of [-5, 0, 5]) l([x, y + 6, x + a, y - 5], '#927661', 0.9);
          }
        break;
      case 'training-dummy':
        bar([-15, 4, 15, 4], dark, 5);
        bar([0, 3, 0, -43], wood, 5);
        bar([-24, -28, 24, -28], oak, 5);
        b(-12, -34, 24, 26, '#b98a52', 6);
        o(0, -46, 10, 11, '#c8a263');
        l([-7, -50, 6, -43], dark);
        for (let x of [-5, 0, 5]) l([x, -54, x + 2, -60], gold, 2);
        for (let [r, f] of [
          [10, red],
          [6, paper],
          [3, red],
        ])
          o(0, -23, r, r, f);
        break;
      case 'field-kitchen':
        for (let d of [-1, 1]) bar([d * 28, 3, d * 20, -45], wood, 4);
        bar([-28, -44, 28, -44], oak, 4);
        l([0, -43, 0, -34, -13, -24, 13, -24, 0, -34], iron, 2);
        for (let d of [-1, 1]) bar([-16, d * 3, 16, -d * 3], dark, 4);
        fire(0, -3, 0.69);
        poly([-17, -24, -14, -13, -8, -8, 8, -8, 14, -13, 17, -24], iron);
        o(0, -24, 17, 5, '#252d32');
        o(0, -24, 14, 3, '#975631');
        for (let x of [-7, -1, 8]) o(x, -24, 2, 1.3, gold, null);
        l([-12, -19, -9, -14, -5, -13], silver, 1.5);
        break;
      case 'ore-cart':
        for (let x of [-20, 20]) {
          o(x, 0, 8, 8, iron);
          o(x, 0, 4, 4, silver);
          o(x, 0, 1, 1, ink);
        }
        beam(-32, -11, 64, 6, dark);
        for (let [x, y] of [
          [-21, -26],
          [-7, -33],
          [8, -30],
          [21, -26],
        ]) {
          poly([x - 11, y + 6, x - 7, y - 8, x + 3, y - 10, x + 10, y - 3, x + 8, y + 7], slate);
          poly([x - 7, y - 8, x + 3, y - 10, x, y - 3, x - 8, y + 1], silver, null);
        }
        poly([-34, -28, 34, -28, 27, -9, -27, -9], wood);
        l([-28, -18, 28, -18], dark);
        bar([-35, -29, 35, -29], iron, 3);
        for (let d of [-1, 1]) {
          bar([d * 25, -28, d * 20, -9], iron, 3);
          o(d * 24, -25, 1, 1, paper, null);
        }
        break;
      case 'bone-pile':
        c.scale(0.83, 0.83);
        for (let [x, y, u, v] of [
          [-7, 4, 28, -10],
          [-7, -12, 25, 3],
          [9, 0, 31, 0],
        ]) {
          bar([x, y, u, v], paper, 2);
          for (let [a, h] of [
            [x, y],
            [u, v],
          ])
            o(a, h, 2.5, 3, paper);
        }
        o(-15, -10, 12, 11, '#caba9c');
        b(-22, -6, 15, 8, paper);
        for (let x of [-20, -11]) o(x, -10, 3, 3, ink);
        for (let x of [-18, -14, -10]) l([x, -1, x, 2], dark, 0.9);
        break;
      case 'crown-foundry-forming':
        b(-29, -6, 58, 11, slate);
        for (let x of [-24, 15]) {
          b(x, -52, 9, 48, iron);
          l([x + 2, -49, x + 2, -7], silver, 1);
        }
        b(-28, -55, 56, 9, '#787780');
        b(-6, -46, 12, 17, silver);
        b(-14, -32, 28, 10, iron);
        b(-13, -13, 26, 7, iron);
        b(-9, -17, 19, 4, '#e68d4b');
        o(24, -32, 9, 9, wood);
        o(24, -32, 4, 4, gold);
        break;
      case 'crown-foundry-finishing':
        table(29, 12);
        o(-4, -28, 19, 19, '#8c8981');
        o(-4, -28, 15, 15, '#b6ad9d');
        o(-4, -28, 5, 5, iron);
        bar([-4, -28, 1, -14], wood, 4);
        bar([-4, -28, -10, -14], wood, 4);
        bar([12, -29, 30, -35], silver, 2);
        bar([25, -33, 34, -36], wood, 3);
        break;
      case 'crown-foundry-cooling-rack':
        for (let x of [-27, 27]) bar([x, 3, x, -37], iron, 4);
        for (let y of [-7, -33]) bar([-30, y, 30, y], wood, 4);
        for (let x of [-18, -6, 6, 18]) {
          poly([x - 3, -31, x + 3, -31, x + 3, -11, x, -4, x - 3, -11], x < 0 ? silver : '#d18958');
          l([x, -29, x, -12], paper, 0.9);
          bar([x - 4, -30, x + 4, -30], iron, 2);
        }
        break;
    }
    c.restore();
  }

  // Project the entire room from one origin. Fixed-seed grain and mortar stay
  // registered when the camera moves or the backing store is rebuilt.
  function drawInteriorFloor(c, p, id, size) {
    if (id === 'archive') return archiveFloor(c, p, size);
    if (!hasInteriorFloor(id)) return;
    c.save();
    c.transform(0.76, 0.27, -0.76, 0.27, p.x, p.y);
    c.beginPath();
    c.rect(0, 0, size, size);
    c.clip();
    const box = (x, y, w, h, f) => {
        c.fillStyle = f;
        c.fillRect(x, y, w, h);
      },
      line = (a, f, w = 1) => {
        c.beginPath();
        for (let i = 0; i < a.length; i += 2) i ? c.lineTo(a[i], a[i + 1]) : c.moveTo(a[i], a[i + 1]);
        c.strokeStyle = f;
        c.lineWidth = w;
        c.stroke();
      },
      disk = (x, y, w, h, f) => {
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, 7);
        c.fillStyle = f;
        c.fill();
      },
      edge = (x, y, w, h, f, n = 2) => {
        c.lineWidth = n;
        c.strokeStyle = f;
        c.strokeRect(x, y, w, h);
      };
    let state = 3526;
    const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
    function paving(x, y, w, h, b, d, t, wood = false) {
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      box(x, y, w, h, t);
      for (let j = 0; j * d < h; j++)
        for (let i = -1; i * b < w; i++) {
          let a = x + i * b + ((j % (wood ? 3 : 2)) * b) / (wood ? 3 : 2),
            u = y + j * d;
          box(a, u, b, d, rnd() < 0.5 ? '#ffdea30a' : '#0e101514');
          line([a + b, u, a, u, a, u + d], '#19131a76', 2);
          line([a + 2, u + d, a + 2, u + 2, a + b, u + 2], '#ffedc533', 1.4);
          if (wood) {
            for (let k of [5, b - 6]) disk(a + k, u + d / 2, 1.6, 1.6, '#2114129b');
            let m = a + 10 + rnd() * 38,
              n = u + 4 + rnd() * (d - 8);
            line([m, n, m + 23, n - 1, m + 57, n + 1, m + 75, n], '#30180c42', 1.2);
            if (rnd() < 0.3) disk(m + 38, n, 6, 1.6, '#4525176b');
          } else {
            if (rnd() < 0.09)
              line([a + 18, u, a + 27, u + 10, a + 23, u + 14, a + 38, u + 21], '#17111b61', 1.5);
            for (let k = 0; k < 3; k++)
              disk(
                a + 5 + rnd() * (b - 10),
                u + 5 + rnd() * (d - 10),
                1 + rnd() * 4,
                1.3,
                '#ffe9bf12',
              );
          }
        }
      c.restore();
    }
    function rug(x, y, w, h, f, g, t) {
      box(x + 2, y + 3, w, h, '#140d137a');
      for (let j = 4; j < h; j += 5) for (let k of [x - 6, x + w]) box(k, y + j, 6, 2, g);
      box(x, y, w, h, f);
      edge(x, y, w, h, '#241925', 3);
      edge(x + 5, y + 5, w - 10, h - 10, g, 3);
      edge(x + 13, y + 13, w - 26, h - 26, t, 2);
      for (let d of [10, w - 10])
        for (let i = 17; i < h - 10; i += 14)
          line(
            [
              x + d - 3,
              y + i,
              x + d,
              y + i - 4,
              x + d + 3,
              y + i,
              x + d,
              y + i + 4,
              x + d - 3,
              y + i,
            ],
            g,
            1.8,
          );
      for (let j = 17; j < h - 15; j += 6) box(x + 16, y + j, w - 32, 1, '#ffeabb14');
      if (id.includes('cellars') || id.includes('signal')) {
        for (let i = 23; i < w - 20; i += 11) {
          box(x + i, y + 15, 3, h - 30, '#ebcb8c28');
          box(x + i + 4, y + 15, 2, h - 30, '#1d111836');
        }
        for (let i of [21, h - 26]) box(x + 15, y + i, w - 30, 4, g);
        return;
      }
      for (let r of [1, 0.75, 0.25]) {
        let a = x + w / 2,
          b = y + h / 2,
          l = (w / 2 - 22) * r,
          k = (h / 2 - 20) * r;
        line([a - l, b, a, b - k, a + l, b, a, b + k, a - l, b], r === 0.75 ? t : g, 2.5);
      }
    }
    function trim(x, y, w, h) {
      edge(x, y, w, h, '#292128', 9);
      edge(x, y, w, h, '#b49465', 3);
      edge(x + 10, y + 10, w - 20, h - 20, '#ad9268', 1.8);
      for (let a of [x, x + w])
        for (let b of [y, y + h]) {
          box(a - 6, b - 6, 12, 12, '#2b2127');
          box(a - 4, b - 4, 8, 8, '#c4a477');
        }
    }
    function soot(x, y, w) {
      for (let i = 0; i < 8; i++) disk(x, y, w - (i * w) / 10, w - (i * w) / 10, '#110c1613');
    }
    if(id==='supply-march'){
      paving(0,0,size,size,74,47,'#52655b');
      function trim(x,y,w,h){
        edge(x,y,w,h,'#30493e',8);edge(x,y,w,h,'#9caa87',2);
      }
      function boards(x,y,w,h){
        paving(x,y,w,h,124,19,'#786049',true);
        edge(x,y,w,h,'#493929',8);edge(x,y,w,h,'#bc9f71',2);
        for(let t=10;t<w;t+=36)for(let v of [6,h-6])disk(x+t,y+v,2,2,'#413628')
      }
      boards(162,36,405,207);boards(585,36,276,207);
      boards(489,589,370,268);
      paving(25,271,850,129,85,43,'#6b7c70');trim(25,271,850,129);
      for(let [x,w] of [[285,145],[635,155]]){
        paving(x,405,w,148,w,18.5,'#917454',true);
        edge(x,405,w,148,'#513e2e',5);
        for(let i of [8,w-8])for(let t=415;t<550;t+=18.5)disk(x+i,t,2,2,'#423725')
      }
      const pool=[[24,588],[91,562],[154,571],[185,586],[237,578],[256,589],[302,562],[363,565],[418,582],[429,604],[461,621],[450,675],[407,680],[386,709],[351,704],[323,731],[264,733],[230,792],[170,830],[107,829],[47,789],[23,733]];
      function fill(a,k){c.beginPath();for(const v of a)c.lineTo(...v);c.closePath();c.fillStyle=k;c.fill()}
      fill(pool,'#61583f');c.save();c.clip()
      for(let j=0;j<4;j++)fill(pool.map(([x,y])=>[x+(238-x)*j*.014,y+(702-y)*j*.021]),['#635b45','#908163','#726446','#896948'][j])
      for(let i=0;i<44;i++){
        const x=300+150*rnd(),y=595+100*rnd();disk(x,y,3+rnd()*8,3+rnd()*6,'#604c385e')
      }
      for(let j=0;j<4;j++)fill(pool.map(([x,y])=>[x*(.84-j*.022)+12+j*3+5*Math.sin(y),y+(695-y)*(.105+.035*j)+j*2+7*Math.cos(x)]),['#9c9770','#709287','#416f71','#355d65'][j])
      for(let j=0;j<35;j++){let x=64+275*rnd(),y=642+114*rnd();if(x>215&&y>694)continue;line([x,y,x+10,y-8,x+18,y-16],'#aed4c46b',2)}
      c.restore()
      for(let [x,y] of [[87,714],[123,734],[148,770],[207,644]])for(let i=0;i<3;i++){
        let a=x+i*10,b=y+i*4;disk(a,b,10,10,'#2b4e47');disk(a-2,b-2,9,9,'#829461');line([a,b,a+7,b-5],'#506a48',2)
      }
      for(const [x,y] of [[55,610],[185,598],[396,605],[375,693],[116,813],[226,777],[272,595],[419,630]]){
        for(let i=0;i<7;i++){
          const u=x+18*rnd(),v=y+15*rnd(),a=9+24*rnd(),t=15*rnd()-7;
          disk(u,v,5,4,'#2f3d324f');
          fill([[u-3,v+1],[u-a+t,v-a-t],[u+2,v-2]],i%2?'#a2aa65':'#657b4d')
        }
      }
      edge(15,15,870,870,'#293831',13);edge(15,15,870,870,'#859883',3);
    } else if (id === 'crypt') {
      paving(0, 0, size, size, 96, 53, '#534a50');
      paving(170, 940, 514, 422, 76, 48, '#665557');
      trim(180, 950, 494, 401);
      rug(216, 1156, 112, 66, '#642831', '#b39462', '#a9564d');
      rug(530, 1156, 112, 66, '#642831', '#b39462', '#a9564d');
      rug(734, 1064, 175, 144, '#403047', '#b19065', '#88526a');
      soot(285, 1300, 52);
    } else if (id === 'supply-vale') {
      paving(0, 0, size, size, 153, 26, '#77583e', true);
      paving(480, 151, 370, 335, 92, 56, '#706655');
      box(90, 180, 250, 180, '#64513a');
      edge(90, 180, 250, 180, '#493825', 5);
      for (let i = 0; i < 140; i++)
        disk(
          94 + 241 * rnd(),
          186 + 168 * rnd(),
          1 + 3 * rnd(),
          1.7,
          i % 2 ? '#26191155' : '#c8a06655',
        );
      rug(111, 651, 238, 172, '#713c33', '#ceab74', '#935645');
      rug(728, 503, 117, 169, '#374a43', '#bc995e', '#697861');
      for (let a of [488, 841]) box(a, 151, 5, 334, '#47382a');
      for (let b of [425, 454]) line([498, b, 626, b + 2, 693, b, 746, b + 3], '#30201544', 4);
    } else if (id.includes('cellars')) {
      paving(0, 0, size, size, 72, 36, '#765544');
      rug(741, 177, 190, 142, '#38534b', '#c4a275', '#7f8561');
      rug(130, 477, 270, 157, '#815035', '#cca76b', '#b8844e');
      rug(620, 795, 172, 116, '#384c45', '#bc996c', '#7a8563');
    } else if (id.includes('watchhouse')) {
      paving(0,0,size,size,83,56,'#53655e');
      // timber duty room, worn central aisle and masonry thresholds
      function border(x,y,w,h){
        edge(x,y,w,h,'#303f37',7); edge(x,y,w,h,'#a9aa89',2);
      }
      function deck(x,y,w,h){
        paving(x,y,w,h,156,24,'#796a52',true);
        edge(x,y,w,h,'#463c2d',8);edge(x,y,w,h,'#b49b6e',2);
        for(let i=6;i<w;i+=45) for(let j of [5,h-5]) disk(x+i,y+j,2,2,'#342e23')
      }
      deck(620,562,453,372);
      paving(480,0,124,size,62,43,'#687770');border(480,0,124,size);
      paving(0,78,480,142,77,47,'#66766a');border(0,78,480,142);
      deck(12,242,386,115);
      deck(636,28,430,192);
      // Water lies over settled flagstones. Chipped edges follow the masonry joints.
      const bank=[[0,400],[74,400],[74,424],[151,424],[151,411],[221,411],[221,438],[307,438],[307,459],[396,459],[396,435],[466,435],[466,539],[441,539],[441,617],[466,617],[466,738],[439,738],[439,831],[464,831],[464,973],[432,973],[432,1100],[0,1100]];
      function patch(v,k){c.beginPath();for(let p of v)c.lineTo(...p);c.closePath();c.fillStyle=k;c.fill()}
      patch(bank,'#2a4442');c.save();c.clip();
      paving(0,390,475,730,77,52,'#405b58');
      box(0,390,480,740,'#246371aa');
      for(let i=0;i<60;i++){
        let x=rnd()*455,y=405+rnd()*710;
        disk(x,y,20+rnd()*70,15+rnd()*44,i%2?'#143f4729':'#7cafa71a');
        line([x-7,y+8,x+4,y-4,x+11,y-9],'#abd2bf77',1.8);
      }
      for(let [x,y] of [[67,790],[120,1030],[396,625],[175,477],[260,970]]){
        for(let i=0;i<6;i++){
          let a=x+55*rnd(),b=y+45*rnd(),r=5+7*rnd()
          disk(a,b,r,r,'#253f3c');disk(a-2,b-2,r,r,i%2?'#769263':'#657f57');
          line([a-3,b-2,a+r,b-5],'#425e48',2)
        }
      }
      c.restore();
      for(let j=0;j<14;j++){
        const [x,y]=bank[j],[u,v]=bank[j+1];
        patch([[x,y],[u,v],[u+16,v+16],[x+16,y+16]],'#324940');
        line([x,y,u,v],'#97a491',3);
        line([x+16,y+16,u+16,v+16],'#8baea490',2)
      }
      for(let i=0;i<4;i++){
        const x=392+i*21;
        box(x,658,22,140,['#476961','#56766a','#758773','#94a18a'][i]);
        edge(x,658,22,140,"#35463c",2); line([x+3,659,x+3,797],"#acb39a",2); line([x+19,659,x+19,797],"#304f47",4)
      }
      for(let [x,y] of [[168,554],[123,885],[324,916],[288,583]]){
        disk(x,y,67,46,'#253e36a0');disk(x,y,62,41,'#676745');
        for(let i=0;i<75;i++){
          const a=rnd()*6.28,b=x+Math.cos(a)*rnd()*60,d=y+Math.sin(a)*rnd()*39;
          line([b,d,b+12*Math.sin(a),d-14*Math.cos(a)],i%2?'#ad9865':'#7f8254',2)
        }
      }
      for(let [x,y] of [[751,106],[764,686],[288,583]]){
        for(let j=0;j<26;j++){
          let a=x+rnd()*75-35,b=y+rnd()*48-24; line([a,b,a+9,b-8],'#b3996588',2)
        }
      }
    } else if (id.includes('signal')) {
      paving(0, 0, size, size, 110, 61, '#69665b');
      paving(695, 235, 178, 162, 59.34, 54, '#504d46');
      edge(695, 235, 178, 162, '#383532', 5);
      soot(785, 315, 91);
      rug(141, 474, 334, 166, '#614031', '#bca16e', '#a15a36');
    } else if (id.includes('shrine')) {
      paving(0, 0, size, size, 102, 56, '#69534a');
      trim(121, 139, 228, 224);
      rug(146, 172, 113, 170, '#673136', '#d1a66c', '#aa6449');
      rug(603, 157, 161, 142, '#5f3030', '#c19b61', '#a46941');
      rug(142, 480, 328, 142, '#684035', '#bc986c', '#985234');
    } else {
      paving(0, 0, size, size, 98, 54, '#514b52');
      for (let [a, b, w, h] of [
        [121, 146, 132, 303],
        [535, 183, 127, 142],
        [576, 496, 135, 133],
        [858, 465, 123, 116],
      ]) {
        paving(a, b, w, h, w / 3, h / 5, '#734c41');
        edge(a, b, w, h, '#27252b', 5);
        soot(a + w / 2, b + h / 2, w * 0.55);
      }
      for (let a of [475, 716]) {
        box(a, 140, 15, 530, '#29232b');
        for (let b = 143; b < 667; b += 9) box(a + 1, b, 13, 4, '#746763');
      }
    }
    c.restore();
    if(id==='supply-march'){
      c.save();c.translate(p.x,p.y)
      const P=(x,y,h)=>[(x-y)*.76,(x+y)*.27-h]
      function panel(a,k){c.beginPath();for(let q of a)c.lineTo(...q);c.closePath();c.fillStyle=k;c.fill();c.strokeStyle='#2e3934';c.lineWidth=1;c.stroke()}
      for(let [a,b] of [[185,285],[430,635],[790,835]]){
        for(let i=0;i<3;i++){
          let h=i*7
          panel([P(b,435,h),P(b,495,h),P(b,495,h+7),P(b,435,h+7)],'#566e62')
          for(let x=a;x<b;){let X=Math.min(b,x+((x===a&&i%2)?16:34));panel([P(x,495,h),P(X,495,h),P(X,495,h+7),P(x,495,h+7)],'#79907d');x=X}
        }
        for(let x=a;x<b;x+=40){let X=Math.min(b,x+40);panel([P(x,435,21),P(X,435,21),P(X,495,21),P(x,495,21)],'#9ba891')}
      }
      c.restore()
    }
      if(id==='side-march-watchhouse'){
      c.save(); c.translate(p.x,p.y);c.lineJoin='round';
      const pt=(u,v,h=0)=>[(u-v)*.76,(u+v)*.27-h];
      function shape(a,col,stroke='#2a3d39',w=1){
        c.beginPath();for(let v of a)c.lineTo(...v);if(col){c.closePath();c.fillStyle=col;c.fill()}
        if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
      }
      for(let side of [-1,1]){
        const f=(x,h,d=0)=>side===1?pt(x,d,h):pt(d,x,h)
        function panel(x,X,b,t,k,d=0){shape([f(x,b,d),f(X,b,d),f(X,t,d),f(x,t,d)],k)}
        panel(0,size,-1,54,'#536961');
        for(let j=0;j<5;j++)for(let x=0;x<size;){
          const X=Math.min(x+(j%2&&x===0?18:38),size)
          panel(x,X,j*10,j*10+10,j===0?'#4e6a61':(side===1?['#76897b','#849486','#7b8f81']:['#60776d','#6a8175','#708577'])[(j+Math.floor(x/38))%3])
          shape([f(x+1,j*10+9),f(X-1,j*10+9)],null,'#bfd2ac55',1)
          x=X
        }
        panel(0,size,50,55,'#8c704d')
        shape([f(0,55),f(size,55),f(size,55,-12),f(0,55,-12)],'#aab59e')
        panel(0,size,2,6,'#40594f')
        for(let x of (side===1?[104,470,1000]:[53,238,425,835,1010])){
          panel(x-6,x+6,0,54,'#725b43',3)
          panel(x-4,x-1,0,51,'#a68557',4)
          for(let d of [-1,1])shape([f(x,29,4),f(x+d*21,50,4),f(x+d*13,50,4),f(x,39,4)],'#8c704c')
          for(let h of [5,42])panel(x-7,x+7,h,h+5,'#405956',5)
        }
        for(let x of [362,680,885]){
          panel(x-7,x+7,18,43,'#263e37')
          panel(x-3,x+3,20,41,'#9bb8a3')
          panel(x-10,x+10,15,19,'#b0b99c')
        }
        for(let x of [side===1?758:604]){
          const [a,b]=f(x,34,5)
          c.save();c.translate(a,b);c.transform(.94,side*.33,0,1,0,0)
          shape([[-15,-15],[15,-15],[15,13],[9,12],[7,20],[0,16],[-12,21],[-15,12]],'#584660')
          shape([[-18,-15],[18,-15]],null,'#bc9d6e',3)
          art_insignia.profile(c,0,-1,1.25);c.restore()
        }
        for(let x=340;x<575;x+=7){
          const h=6+4*Math.sin(x*.24)+2*Math.cos(x*.61)
          shape([f(x+1,1),f(x+8,1),f(x+8,h),f(x+1,h+2)],'#69795399',null)
        }
        const g=(x,h,d=0)=>side===1?pt(x,size+d,h):pt(size+d,x,h)
        for(let x=0;x<size;x+=44){
          const X=Math.min(size,x+44)
          shape([g(x,0),g(X,0),g(X,-11),g(x,-11)],'#3b534d')
          shape([g(x,0),g(X,0),g(X,0,-12),g(x,0,-12)],'#8b9c89')
        }
      }

      // Recess in the left perimeter wall, on its projected axis.
      c.save();c.translate(...pt(0,150));c.transform(1,-.27/.76,0,1,0,0);
      const rect=(x,y,w,h,k)=>shape([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],k);
      rect(-38,-66,76,66,'#172c29');
      rect(-32,-57,13,57,'#624c37');
      for(let x of [-39,31]){rect(x,-63,9,64,'#906d47');rect(x,-11,9,7,'#415756');rect(x,-54,9,6,'#415756')}
      rect(-44,-69,88,9,'#98784e');rect(-46,-73,92,4,'#a9b19b');
      for(let x of [-35,35])shape([[x,-61],[x*.5,-61],[x,-43]],'#826143');
      c.restore()
      for(let j=0;j<2;j++)shape([pt(j*11,97),pt(j*11,203),pt(j*11+11,203),pt(j*11+11,97)],j?'#889581':'#b5b9a0')
      // Keep the desk on the floor after the player learns the codex.
      c.save();
      c.translate(...pt(735,635));
      for (const x of [-31,26])
        shape([[x,-23],[x+6,-23],[x+6,2],[x,2]], '#705039');
      shape([[-36,-22],[36,-22],[36,-15],[-36,-15]], '#805c3e');
      shape([[-37,-22],[37,-22],[30,-39],[-30,-39]], '#a5885b');
      c.restore();
      // Surviving arms rail beside the dry guardroom.
      c.save(); c.translate(...pt(1032,727));c.transform(1,-.35,0,1,0,0)
      const bar=(x,y,u,v,w,k)=>{shape([[x,y],[u,v]],null,'#26312c',w+2);shape([[x,y],[u,v]],null,k,w)}
      for(let x of [-45,45])bar(x,3,x,-43,6,'#876448')
      for(let h of [-5,-34])bar(-50,h,50,h,6,'#86644b')
      for(let x of [-33,-17,1]){
        bar(x,0,x+4,-49,3,'#af8b5b')
        shape([[x,-47],[x+4,-61],[x+9,-47],[x+4,-43]],'#92aaa4')
      }
      art_insignia.shield(c,(x,h)=>[x+23,-h-19],0,1.25)
      c.restore()
      for(let [x,y] of [[32,459],[54,472],[287,485],[400,535],[343,1050],[46,1020],[76,999],[429,818]]){
        let [a,b]=pt(x,y);
        for(let i=-4;i<=4;i++){
          shape([[a+i*2,b],[a+i*3,b-6],[a+i*4,b-15-6*Math.cos(i+x)]],null,i%2?'#89976a':'#acac71',1.6)
        }
        shape([[a-14,b],[a,b+2],[a+16,b-1]],null,'#93b5aa',1)
      }
      c.restore()
    }
  }

  function treasuryCoffer(c,region,large=false,right=false){
    c.save();c.lineJoin='round';c.lineCap='round';
    if(large)c.scale(1.44,1.44)
    const [band,glint,wood,side,top]=[
      ['#456045','#9fac71','#b17c46','#775032','#d4a662'],
      ['#2f5956','#87aaa0','#ad7747','#75472f','#d1a56d'],
      ['#455565','#afbbc2','#97664a','#634333','#bc9061'],
      [],['#65436a','#d2a5ae','#975643','#633b35','#bf8159']
    ][region],ink='#242822',brass='#edbf68';
    const P=(x,y,h)=>[x-y-6,8-(x+y)*.355-h];
    function path(a,f,w=1.1,s=ink){
      c.beginPath();for(let v of a)c.lineTo(...P(...v))
      if(f){c.closePath();c.fillStyle=f;c.fill()}
      if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
    }
    function dot(x,y,h,r,k){c.fillStyle=k;c.beginPath();c.arc(...P(x,y,h),r,0,6.29);c.fill()}
    c.fillStyle='#101b1a55';c.beginPath();c.ellipse(0,2,25,7,0,0,6.29);c.fill()
    path([[0,0,0],[0,18,0],[0,18,18],[0,0,18]],side)
    path([[0,0,0],[30,0,0],[30,0,18],[0,0,18]],wood)
    for(let h of [5,10,15])path([[0,18,h],[0,0,h],[30,0,h]],null,.8,'#352317a0')
    path([[0,0,15],[0,18,15],[0,18,19],[0,0,19]],side)
    path([[0,0,15],[30,0,15],[30,0,19],[0,0,19]],wood)
    const arc=large?[[0,19],[2,23],[5,25],[9,26],[13,25],[16,23],[18,19]]:[[0,19],[6,19],[12,19],[18,19]];
    if(large)path(arc.map(([y,h])=>[0,y,h]),side)
    for(let i=1;i<arc.length;i++){
      const [u,a]=arc[i-1],[v,b]=arc[i];
      path([[0,u,a],[30,u,a],[30,v,b],[0,v,b]],large?[0,wood,top,'#dfb87f',top,wood,side][i]:top,.75,'#473628')
    }
    path([[0,0,19],[30,0,19]],null,.85,'#f2c789')
    for(let x of [2,24]){
      const rail=t=>[[t,0,0],...arc.map(([y,h])=>[t,y,h])];
      path([...rail(x),...rail(x+4).reverse()],band,.85)
      path(rail(x+1),null,.65,glint)
      for(let z of [2.6,16.8])dot(x+2,0,z,.8,region===2?glint:brass)
    }
    path([[0,2,2],[0,16,2],[0,16,5],[0,2,5]],band,.75)
    path([[0,5,12],[0,5,9],[0,13,9],[0,13,12]],null,2.6,ink)
    path([[0,5,12],[0,5,9],[0,13,9],[0,13,12]],null,1.1,glint)
    path([[12,0,17],[18,0,17],[18,0,9],[15,0,7],[12,0,9]],band,.9)
    if(large){
      path([[11,0,15],[19,0,15],[19,0,8],[11,0,8]],brass)
      dot(15,0,12.5,1.35,ink);path([[15,0,12],[15,0,10]],null,1.5)
    }else{
      dot(15,0,12,5.2,ink);dot(15,0,12,4.3,brass)
      path([[15,0,15],[17,0,12],[15,0,9],[13,0,12]],"#804523",0)
    }
    if(!large){
      const [linen,sun,fold]=[
        ['#b4aa72','#e0d19a','#82774e'],
        ['#9aa98b','#cadaae','#61786a'],
        ['#b8ac91','#e3d6b6','#817567'],
        [],['#ad8b91','#dcb7ae','#775768']
      ][region]
      c.translate(right?22:-21,8)
      c.beginPath();c.ellipse(0,0,11,3.4,0,0,6.29);c.fillStyle='#141d1966';c.fill()
      function cloth(d,k,w=0,s=ink){
        c.beginPath();for(let a of d)if(a.length===4)c.quadraticCurveTo(...a);else c.lineTo(...a)
        if(k){c.closePath();c.fillStyle=k;c.fill()}
        if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
      }
      cloth([[-2,-15],[-5,-20],[-1,-19],[2,-21],[5,-20],[3,-15],[7,-12,8,-7],[11,-1,6,0],[1,2,-6,0],[-11,-1,-8,-8],[-7,-11,-2,-15]],linen,1.2)
      cloth([[2,-14],[9,-9,8,-3],[7,2,-6,-.5],[4,-1,4,-6]],fold)
      cloth([[-2,-13],[-8,-8,-6,-3],[-4,-2,-3,-4],[-4,-7,-2,-13]],sun)
      cloth([[1,-12],[-1,-10,0,-7]],null,.8,fold)
      cloth([[-1,-19],[0,-16],[2,-19]],null,.9,fold)
      cloth([[-3,-15],[0,-14,4,-15]],null,3.1,ink)
      cloth([[-3,-15],[0,-14,4,-15]],null,1.9,band)
      cloth([[-3,-15],[0,-14,3,-15]],null,.7,glint)
      cloth([[3,-15],[5,-13,5,-10]],null,1.2,band)
    }
    c.restore()
  }
  // Shared Canvas and Pixi texture artwork. The Lifebinder keeps the ceremonial body.
  function jeweledSkeleton(ctx, e) {
    const builder = e.captainProfile === 'vale-mason',
      ranged = !builder && e.ranged,
      guard = !!e.guard && !builder,
      ink = '#292629',
      cream = guard ? '#e7debf' : '#f0e1be',
      metal = guard ? '#cad6dc' : ranged ? '#9eb6b4' : '#d5a34a',
      shade = guard ? '#576478' : ranged ? '#52676b' : '#88562b',
      light = guard ? '#fcf9e8' : ranged ? '#e9eddc' : '#fbe2a2',
      gem = guard ? (ranged ? '#87d2b3' : '#ffb764') : ranged ? '#e06261' : '#2ebd97',
      dark = guard ? (ranged ? '#38574c' : '#914026') : ranged ? '#82393c' : '#235848';
    function path(d, f, w = 0.65, k = ink) {
      ctx.beginPath();
      d();
      ctx.fillStyle = f;
      ctx.fill();
      if (w) {
        ctx.strokeStyle = k;
        ctx.lineWidth = w;
        ctx.stroke();
      }
    }
    function jewel(x, y, r, facet = gem, base = dark) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(r, r);
      path(
        () => {
          ctx.moveTo(-1, -0.3);
          ctx.lineTo(-0.4, -1);
          ctx.lineTo(0.65, -0.85);
          ctx.lineTo(1, 0.1);
          ctx.lineTo(0.35, 1);
          ctx.lineTo(-0.65, 0.76);
          ctx.closePath();
        },
        base,
        0.22,
        metal,
      );
      path(
        () => {
          ctx.moveTo(-1, -0.3);
          ctx.lineTo(-0.4, -1);
          ctx.lineTo(0.65, -0.85);
          ctx.lineTo(1, 0.1);
          ctx.lineTo(0, 0.43);
          ctx.closePath();
        },
        facet,
        0,
      );
      path(
        () => {
          ctx.moveTo(-0.4, -1);
          ctx.lineTo(0.07, -0.22);
          ctx.lineTo(-0.9, -0.35);
          ctx.closePath();
        },
        '#fff',
        0,
      );
      path(
        () => {
          ctx.moveTo(0.65, -0.85);
          ctx.lineTo(0.07, -0.22);
          ctx.lineTo(1, 0.1);
          ctx.closePath();
        },
        '#ffffff88',
        0,
      );
      ctx.restore();
    }
    ctx.save();
    ctx.lineJoin = 'round';

    ctx.lineCap = 'round';
    const ivory = '#ded1ad',
      shadow = '#99866a';
    function stroke(d, col, w) {
      ctx.lineWidth = w;
      ctx.strokeStyle = col;
      ctx.beginPath();
      d();
      ctx.stroke();
    }
    function limb(x, y, u, v, r = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(v - y, u - x));
      ctx.scale(Math.hypot(v - y, u - x) / 10, r);
      path(
        () => {
          ctx.moveTo(0, -1.8);
          ctx.quadraticCurveTo(1, -2, 2, -1);
          ctx.quadraticCurveTo(5, -0.4, 8, -1);
          ctx.quadraticCurveTo(10, -2.6, 11, -1);
          ctx.quadraticCurveTo(12, 0, 11, 1);
          ctx.quadraticCurveTo(10, 2.5, 8, 1);
          ctx.quadraticCurveTo(5, 0.45, 2, 1);
          ctx.quadraticCurveTo(0, 2.5, -1, 1);
          ctx.quadraticCurveTo(-2, 0, 0, -1.8);
          ctx.closePath();
        },
        ivory,
        0.7,
      );
      stroke(
        () => {
          ctx.moveTo(1, 0.7);
          ctx.quadraticCurveTo(5, 0, 9, 0.65);
        },
        shadow,
        0.52,
      );
      ctx.restore();
    }
    function fist(x, y, direction = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(direction, 1);
      path(() => {
        ctx.moveTo(-3, -1);
        ctx.lineTo(-1, -2.7);
        ctx.lineTo(1, -2);
        ctx.lineTo(1.6, 1.8);
        ctx.lineTo(-1, 2.6);
        ctx.lineTo(-3, 1);
        ctx.closePath();
      }, shadow);
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(0.4, -1.65 + k * 1.14);
        ctx.rotate(0.07 * k - 0.14);
        path(
          () => {
            ctx.moveTo(-1.6, -0.6);
            ctx.lineTo(0.9, -0.73);
            ctx.quadraticCurveTo(2.1, -0.5, 1.6, 0.48);
            ctx.lineTo(-0.9, 0.65);
            ctx.closePath();
          },
          cream,
          0.37,
        );
        ctx.restore();
      }
      path(
        () => {
          ctx.moveTo(-3, -0.6);
          ctx.quadraticCurveTo(-2, -3.6, 0.5, -2.6);
          ctx.lineTo(0.2, -1.4);
          ctx.lineTo(-1, 0.1);
          ctx.closePath();
        },
        ivory,
        0.44,
      );
      ctx.restore();
    }
    for (const t of [-1, 1]) {
      ctx.save();
      ctx.scale(t, 1);
      limb(4, 1, 8, 8, 1.2);
      path(() => {
        ctx.moveTo(5.8, 8);
        ctx.lineTo(10, 7);
        ctx.lineTo(10, 13);
        ctx.lineTo(6, 14);
        ctx.closePath();
      }, metal);
      path(
        () => {
          ctx.moveTo(6, 9);
          ctx.lineTo(9, 8.5);
          ctx.lineTo(9, 10);
          ctx.lineTo(6, 11);
          ctx.closePath();
        },
        shade,
        0,
      );
      jewel(8, 8, 1.35);
      path(() => {
        ctx.moveTo(6, 13);
        ctx.lineTo(10, 13);
        ctx.lineTo(10, 14.6);
        ctx.lineTo(13, 16);
        ctx.lineTo(12, 17.7);
        ctx.lineTo(5.7, 17.7);
        ctx.lineTo(5, 16);
        ctx.closePath();
      }, ivory);
      for (let k = 0; k < 3; k++)
        stroke(
          () => {
            ctx.moveTo(7 + k * 1.6, 15.6);
            ctx.lineTo(7.6 + k * 1.6, 17.3);
          },
          ink,
          0.42,
        );
      ctx.restore();
    }
    path(() => {
      ctx.moveTo(-7, -2);
      ctx.quadraticCurveTo(-5, -3, -2, -0.6);
      ctx.lineTo(2, -0.6);
      ctx.quadraticCurveTo(5, -3, 7, -2);
      ctx.lineTo(6, 1);
      ctx.quadraticCurveTo(4, 4, 2, 3);
      ctx.lineTo(0, 4);
      ctx.lineTo(-2, 3);
      ctx.quadraticCurveTo(-4, 4, -6, 1);
      ctx.closePath();
      ctx.moveTo(2, 1);
      ctx.quadraticCurveTo(5, -1, 4, 1.5);
      ctx.quadraticCurveTo(2, 3, 2, 1);
      ctx.closePath();
      ctx.moveTo(-2, 1);
      ctx.quadraticCurveTo(-2, 3, -4, 1.5);
      ctx.quadraticCurveTo(-5, -1, -2, 1);
      ctx.closePath();
    }, ivory);
    // Overlap the tilted jaw and collar so both poses retain a visible neck.
    for (const y of [-22, -19.5]) {
      path(() => {
        ctx.moveTo(-2.2, y);
        ctx.lineTo(2.2, y);
        ctx.lineTo(1.65, y + 3);
        ctx.lineTo(-1.65, y + 3);
        ctx.closePath();
      }, ivory, 0.7);
    }
    for (let k = 1; k < 6; k++) {
      ctx.fillStyle = ivory;
      ctx.fillRect(-1.5, -20 + 3.5 * k, 3, 2.75);
    }
    for (let t of [-1, 1]) {
      ctx.save();
      ctx.scale(t, 1);
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(0, -17 + k * 3.5);
        ctx.scale(1 - 0.06 * k, 0.85);
        path(
          () => {
            ctx.moveTo(0, 2.8);
            ctx.quadraticCurveTo(5.8, 2.4, 7.7, -0.6);
            ctx.quadraticCurveTo(9.4, -1.8, 9, 0.3);
            ctx.quadraticCurveTo(8, 3.7, 0, 4.6);
            ctx.closePath();
          },
          ivory,
          0.55,
        );
        ctx.restore();
      }
      ctx.restore();
    }
    path(() => {
      ctx.moveTo(-1.5, -17);
      ctx.lineTo(1.5, -17);
      ctx.lineTo(0.7, -5);
      ctx.lineTo(0, -4);
      ctx.lineTo(-0.7, -5);
      ctx.closePath();
    }, cream);
    for (let t of [-1, 1]) {
      ctx.save();
      ctx.scale(t, 1);
      path(() => {
        ctx.moveTo(5.6, -17);
        ctx.quadraticCurveTo(8, -20, 10, -16);
        ctx.lineTo(13, -11);
        ctx.lineTo(10, -9);
        ctx.lineTo(6, -14);
        ctx.closePath();
      }, metal);
      path(
        () => {
          ctx.moveTo(7, -17);
          ctx.lineTo(9, -17);
          ctx.lineTo(11, -12);
          ctx.closePath();
        },
        light,
        0,
      );
      ctx.restore();
    }
    path(() => {
      ctx.moveTo(-9, -18);
      ctx.quadraticCurveTo(0, -12, 9, -18);
      ctx.quadraticCurveTo(7, -13, 0, -10);
      ctx.quadraticCurveTo(-8, -13, -9, -18);
      ctx.closePath();
    }, metal);
    path(
      () => {
        ctx.moveTo(-7, -16);
        ctx.quadraticCurveTo(0, -11, 7, -16);
        ctx.quadraticCurveTo(0, -9, -7, -16);
        ctx.closePath();
      },
      light,
      0,
    );
    if (builder) {
      // A leather bib and a broad skirt give the foreman his own silhouette.
      for (const side of [-1,1]) {
        stroke(() => {ctx.moveTo(side*6,-18);ctx.lineTo(side*4,-9);},ink,3.5);
        stroke(() => {ctx.moveTo(side*6,-18);ctx.lineTo(side*4,-9);},'#bd7844',2);
      }
      path(() => {
        ctx.moveTo(-6,-11);ctx.lineTo(6,-11);ctx.lineTo(8,-4);ctx.lineTo(10,6);
        ctx.quadraticCurveTo(0,9,-10,6);ctx.lineTo(-8,-4);ctx.closePath();
      }, '#813931',1);
      stroke(() => {ctx.moveTo(-8,5);ctx.quadraticCurveTo(0,7,8,5);}, '#d99558',1);
      stroke(() => {ctx.moveTo(-8,-3);ctx.lineTo(8,-3);}, '#382232',3.4);
      path(()=>ctx.rect(-2.6,-5,5.2,4),metal);
      path(()=>ctx.rect(-1.4,-4,2.8,2),shade,0);
      path(() => {
        ctx.moveTo(-9,-19); ctx.quadraticCurveTo(0,-15,9,-19);
        ctx.lineTo(6,-15); ctx.lineTo(-1,-11); ctx.lineTo(-8,-15);ctx.closePath();
      }, '#674f6d');
      stroke(() => {ctx.moveTo(-6,-16);ctx.lineTo(-1,-14);ctx.lineTo(6,-17);}, '#b293bd',1);
    }
    if (guard) {
      // Raised silver shoulders with a dark return under the rim.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        path(() => {
          ctx.moveTo(3, -18); ctx.quadraticCurveTo(12, -25, 15, -14);
          ctx.lineTo(9, -12); ctx.closePath();
        }, shade, 1);
        path(() => {
          ctx.moveTo(4, -18); ctx.quadraticCurveTo(11, -23, 14, -16);
          ctx.lineTo(8, -14.5); ctx.closePath();
        }, metal, 0);
        stroke(() => {ctx.moveTo(6,-18);ctx.lineTo(10,-19);}, light, 1.35);
        ctx.restore();
      }
      path(() => {
        ctx.moveTo(-7,-16); ctx.lineTo(0,-14); ctx.lineTo(7,-16);
        ctx.lineTo(5,-9); ctx.lineTo(0,-6); ctx.lineTo(-5,-9); ctx.closePath();
      }, shade, 1);
      path(() => {
        ctx.moveTo(-6,-15); ctx.lineTo(0,-13); ctx.lineTo(6,-15);
        ctx.lineTo(4,-12); ctx.lineTo(0,-8); ctx.lineTo(-4,-10); ctx.closePath();
      }, metal, 0);
      stroke(() => {ctx.moveTo(-5,-14);ctx.lineTo(-2,-12);},light,1.25);
    }
    if (!builder) jewel(0, -11, 2.1);
    ctx.translate(0, -31);
    ctx.rotate(builder ? 0.055 : ranged ? 0.1 : -0.09);
    if (builder) {
      // Squared cheekbones, a wide gold-capped grin and mismatched stones.
      path(() => {
        ctx.moveTo(-11,-6);ctx.quadraticCurveTo(0,-13,11,-6);
        ctx.lineTo(12,1);ctx.lineTo(9,4);ctx.lineTo(8,9);
        ctx.quadraticCurveTo(0,12,-8,9);ctx.lineTo(-9,4);ctx.lineTo(-12,1);ctx.closePath();
      },cream,1.2);
      path(() => {
        ctx.moveTo(-11,-5);ctx.lineTo(10,-6);ctx.lineTo(11,0);ctx.lineTo(7,2.5);
        ctx.lineTo(2,1);ctx.lineTo(0,3);ctx.lineTo(-2,1);ctx.lineTo(-9,2);ctx.closePath();
      },'#362840');
      path(()=> {
        ctx.moveTo(-9,3);ctx.quadraticCurveTo(0,6,9,2);ctx.lineTo(7,8);
        ctx.quadraticCurveTo(0,10,-7,8);ctx.closePath();
      },ink);
      for (let i=-3;i<=3;i++) {
        ctx.save();
        ctx.translate(i*2.15,5.15-i*i*0.14-i*0.14);
        ctx.rotate(i*0.09);
        path(()=>ctx.rect(-0.91,0,1.82,3.1),i===2 ? metal : cream,0);
        ctx.restore();
      }
      jewel(5.4,-1.6,3.55,'#be91bf','#543f60');
      const lens = () => ctx.arc(-5.1,-1.35,4.65,0,Math.PI*2);
      path(lens,'#0b444c',2.2);
      stroke(lens,metal,1.3);
      jewel(-5.1,-1.35,2.85);
      stroke(()=>{ctx.moveTo(-8,-3);ctx.lineTo(-6,-4);},cream,1);
      ctx.translate(0, -1.5);
      // Low transverse bicorne, with the mentor's felt and a small malachite cockade.
      path(() => {
        ctx.moveTo(-18,-7); ctx.quadraticCurveTo(-12,-7,-7,-14);
        ctx.quadraticCurveTo(0,-20,7,-14);ctx.quadraticCurveTo(12,-7,18,-7);
        ctx.lineTo(14,-4);ctx.quadraticCurveTo(0,-2,-14,-4);ctx.closePath();
      }, '#453952',1.2);
      stroke(() => {
        ctx.moveTo(-15,-6);ctx.quadraticCurveTo(-10,-7,-6,-13);
        ctx.quadraticCurveTo(0,-18,6,-13);ctx.quadraticCurveTo(10,-7,15,-6);
      }, '#d5ad64',1);
      stroke(()=>{ctx.moveTo(-10,-5);ctx.quadraticCurveTo(0,-4,10,-5);}, '#917196',1.2);
      jewel(7,-8,2.6);
    } else {
      path(
        () => {
          ctx.moveTo(-8, 1);
          ctx.quadraticCurveTo(-12, -4, -7, -9);
          ctx.quadraticCurveTo(-3, -12, 3, -11);
          ctx.quadraticCurveTo(11, -10, 10, -2);
          ctx.lineTo(9, 2);
          ctx.lineTo(7, 4);
          ctx.lineTo(6, 9);
          ctx.quadraticCurveTo(0, 12, -6, 9);
          ctx.lineTo(-7, 5);
          ctx.lineTo(-10, 3);
          ctx.closePath();
        },
        cream,
        1.05,
      );
      path(
        () => {
          ctx.moveTo(-9, -3);
          ctx.quadraticCurveTo(-7, -11, 2, -10);
          ctx.lineTo(-2, -8);
          ctx.lineTo(-1, -7);
          ctx.lineTo(-6, -6);
          ctx.lineTo(-5, -5);
          ctx.closePath();
        },
        metal,
        0,
      );
      path(
        () => {
          ctx.moveTo(9, -4);
          ctx.lineTo(9, 1);
          ctx.lineTo(6, 4);
          ctx.lineTo(5, 2);
          ctx.closePath();
        },
        shade,
        0,
      );
      path(() => {
        ctx.moveTo(-6, 4);
        ctx.quadraticCurveTo(0, 6, 7, 3);
        ctx.lineTo(6, 8);
        ctx.quadraticCurveTo(1, 11, -6, 8);
        ctx.closePath();
      }, ink);
      for (let k = -2; k <= 2; k++) {
        ctx.save();
        ctx.translate(k * 2.12, 5.6 - 0.17 * k * k - 0.23 * k);
        ctx.rotate(-k * 0.095);
        path(
          () => {
            ctx.moveTo(-1, 0);
            ctx.lineTo(1, 0);
            ctx.lineTo(0.8, 2.6);
            ctx.lineTo(-0.8, 2.6);
            ctx.closePath();
          },
          k === (ranged ? -2 : 1) ? metal : cream,
          0.22,
        );
        ctx.restore();
      }
      path(
        () => {
          ctx.moveTo(-1.2, 3);
          ctx.lineTo(0, 0.7);
          ctx.lineTo(1.2, 3);
          ctx.closePath();
        },
        ink,
        0.35,
      );
      for (let t of [-1, 1]) {
        ctx.save();
        ctx.scale(t, 1);
        path(() => {
          ctx.moveTo(1, -3);
          ctx.quadraticCurveTo(5, -6, 8, -3);
          ctx.quadraticCurveTo(9, 1, 5, 2);
          ctx.quadraticCurveTo(1, 3, 1, -3);
          ctx.closePath();
        }, ink);
        jewel(4.55, -1.35, 2.48);
        ctx.restore();
      }
      path(
        () => {
          ctx.moveTo(-2, -6);
          ctx.lineTo(0, -9);
          ctx.lineTo(2, -6);
          ctx.lineTo(0, -4);
          ctx.closePath();
        },
        metal,
        0.45,
      );
    }
    if (guard && ranged) {
      // Turn the felt brim up at the pin. Sweep the plume away from the bow.
      path(() => {
        ctx.moveTo(-10,-6); ctx.lineTo(-7,-15); ctx.quadraticCurveTo(0,-18,7,-14);
        ctx.lineTo(10,-5); ctx.closePath();
      }, '#48394f', 1);
      stroke(() => { ctx.moveTo(-8,-10); ctx.lineTo(8,-8); }, metal, 2);
      path(() => {
        ctx.moveTo(-16,-12); ctx.quadraticCurveTo(-5,-7,15,-6);
        ctx.quadraticCurveTo(13,-2,-6,-4.8); ctx.quadraticCurveTo(-14,-5,-16,-12);
      }, '#604c66', 1.1);
      stroke(() => {ctx.moveTo(-13,-10);ctx.quadraticCurveTo(-6,-6,13,-5);}, '#d5b875', 1);
      path(() => {
        ctx.moveTo(-9,-8); ctx.quadraticCurveTo(-6,-22,-24,-21);
        ctx.lineTo(-20,-18); ctx.lineTo(-22,-18); ctx.lineTo(-16,-14); ctx.lineTo(-18,-14);
        ctx.quadraticCurveTo(-12,-12,-9,-8);
      }, '#318679', .8);
      stroke(() => {ctx.moveTo(-10,-10);ctx.quadraticCurveTo(-12,-18,-21,-20);}, '#b4e2c5', 1);
      jewel(-9,-9,2.2);
    } else if (guard) {
      // High comb and swept brim of a silver morion.
      path(() => {
        ctx.moveTo(-10,-5); ctx.quadraticCurveTo(-9,-14,-2,-15);
        ctx.lineTo(-3,-18); ctx.quadraticCurveTo(8,-15,10,-5); ctx.closePath();
      }, shade, 1);
      path(() => {
        ctx.moveTo(-9,-6); ctx.quadraticCurveTo(-9,-13,-2,-14);
        ctx.lineTo(1,-6); ctx.closePath();
      }, metal, 0);
      stroke(() => {ctx.moveTo(-7,-9);ctx.lineTo(-5,-12);}, light, 1.6);
      stroke(() => {ctx.moveTo(-1,-16);ctx.quadraticCurveTo(3,-13,3,-7);},metal,1.5);
      path(() => {
        ctx.moveTo(-13,-9);ctx.quadraticCurveTo(0,-5,13,-9);
        ctx.quadraticCurveTo(10,-4,0,-4);ctx.quadraticCurveTo(-10,-4,-13,-9);
      },metal,1);
      stroke(() => {ctx.moveTo(-10,-8);ctx.lineTo(-3,-7);},light,1);
      jewel(0,-6.5,1.65);
    }
    ctx.restore();

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!ranged) {
      if (builder) {
        limb(-12,-10,-8,-3,0.95);
        limb(-10.8,-9,-6.5,-4,0.65);
        fist(-8,-3,-1);
      } else {
        limb(-12, -10, -14, -2, 0.86);
        limb(-10.8, -9, -12.4, -2, 0.65);
        fist(-14, 0, -1);
      }
      limb(12, -10, 18, -4, 0.95);
      limb(11, -8, 17, -2, 0.68);
      if (builder) {
        ctx.save();
        ctx.translate(19,-3);
        ctx.rotate(0.16);
        stroke(()=>{ctx.moveTo(0,9);ctx.lineTo(0,-23);},ink,5);
        stroke(()=>{ctx.moveTo(0,9);ctx.lineTo(0,-23);},'#b77646',3);
        stroke(()=>{ctx.moveTo(0,6);ctx.lineTo(0,-7);},dark,3);
        // Steel square face, tapered chisel and a stone set into the cheek.
        path(()=>{
          ctx.moveTo(-10,-19);ctx.lineTo(-6,-24);ctx.lineTo(3,-25);
          ctx.lineTo(7,-24);ctx.lineTo(11,-25);ctx.lineTo(11,-16);
          ctx.lineTo(7,-17);ctx.lineTo(1,-16);ctx.lineTo(-4,-19);ctx.closePath();
        },'#59617a',1.1);
        path(()=>{ctx.moveTo(7,-24);ctx.lineTo(11,-25);ctx.lineTo(11,-16);ctx.lineTo(7,-17);ctx.closePath();},'#b1bfba');
        stroke(()=>{ctx.moveTo(-7,-22);ctx.lineTo(-5,-23);ctx.lineTo(3,-24);ctx.lineTo(6,-23);},cream,1);
        jewel(0,-21,3.3);
        fist(0,0);
        ctx.restore();
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(19, -3);
      ctx.rotate(0.18);
      path(() => {
        ctx.moveTo(-1.1, -6);
        ctx.lineTo(1.1, -6);
        ctx.lineTo(1.1, 5);
        ctx.lineTo(-1.1, 5);
        ctx.closePath();
      }, '#794332');
      path(
        () => {
          ctx.moveTo(-2.3, -5);
          ctx.lineTo(-1.55, -25);
          ctx.lineTo(0, -31);
          ctx.lineTo(1.55, -25);
          ctx.lineTo(2.3, -5);
          ctx.closePath();
        },
        '#afbcb9',
        0.85,
      );
      path(
        () => {
          ctx.moveTo(0, -29);
          ctx.lineTo(1.5, -24);
          ctx.lineTo(2, -5);
          ctx.lineTo(0, -6);
          ctx.closePath();
        },
        '#586e70',
        0,
      );
      stroke(
        () => {
          ctx.moveTo(-1.5, -8);
          ctx.lineTo(-0.9, -24);
          ctx.lineTo(0, -29);
        },
        '#faf1d9',
        0.6,
      );
      stroke(
        () => {
          ctx.moveTo(0, -8);
          ctx.lineTo(0, -22);
        },
        '#385465',
        0.45,
      );
      path(() => {
        ctx.moveTo(-5, -3);
        ctx.lineTo(-4, -5.4);
        ctx.lineTo(-1, -6);
        ctx.lineTo(0, -7);
        ctx.lineTo(1, -6);
        ctx.lineTo(5, -5.4);
        ctx.lineTo(6, -3);
        ctx.lineTo(1, -4);
        ctx.lineTo(0, -3);
        ctx.lineTo(-1, -4);
        ctx.closePath();
      }, metal);
      jewel(0, -5, 1.1);
      path(() => {
        ctx.moveTo(-1.8, 5);
        ctx.lineTo(0, 3.6);
        ctx.lineTo(1.8, 5);
        ctx.lineTo(1.1, 6.8);
        ctx.lineTo(-1, 6.8);
        ctx.closePath();
      }, metal);
      fist(0, 0);
      ctx.restore();
    } else {
      limb(11, -11, 21, -12, 0.93);
      limb(12, -9, 21, -10, 0.65);
      limb(-9, -16, -18, -10, 0.92);
      limb(-18, -10, -9, -13, 0.82);
      stroke(
        () => {
          ctx.moveTo(14, -32);
          ctx.lineTo(-8, -15);
          ctx.lineTo(14, 6);
        },
        ink,
        1.25,
      );
      stroke(
        () => {
          ctx.moveTo(14, -32);
          ctx.lineTo(-8, -15);
          ctx.lineTo(14, 6);
        },
        '#f5e2b0',
        0.54,
      );
      path(
        () => {
          ctx.moveTo(14, -33);
          ctx.quadraticCurveTo(15, -29, 20, -24);
          ctx.quadraticCurveTo(24, -20, 23, -13);
          ctx.lineTo(23, -9);
          ctx.quadraticCurveTo(24, -3, 19, 1);
          ctx.quadraticCurveTo(16, 3, 14, 7);
          ctx.lineTo(13, 6);
          ctx.quadraticCurveTo(14, 2, 17, -0.7);
          ctx.quadraticCurveTo(21, -4, 20, -10);
          ctx.lineTo(20, -14);
          ctx.quadraticCurveTo(21, -19, 18, -22);
          ctx.quadraticCurveTo(13, -28, 13, -32);
          ctx.closePath();
        },
        '#bb7543',
        0.8,
      );
      stroke(
        () => {
          ctx.moveTo(14, -31);
          ctx.quadraticCurveTo(24, -20, 22, -16);
          ctx.moveTo(22, -7);
          ctx.quadraticCurveTo(23, -3, 15, 4);
        },
        '#e5b268',
        0.72,
      );
      path(() => {
        ctx.moveTo(19.6, -14);
        ctx.lineTo(23.5, -14);
        ctx.lineTo(23.5, -7.8);
        ctx.lineTo(19.6, -7.8);
        ctx.closePath();
      }, '#532d25');
      fist(22, -10.7);
      stroke(
        () => {
          ctx.moveTo(-9, -15);
          ctx.lineTo(30, -15);
        },
        ink,
        1.6,
      );
      stroke(
        () => {
          ctx.moveTo(-9, -15);
          ctx.lineTo(30, -15);
        },
        '#efc987',
        0.82,
      );
      path(
        () => {
          ctx.moveTo(29, -17.3);
          ctx.lineTo(36, -15);
          ctx.lineTo(29, -12.7);
          ctx.lineTo(30, -15);
          ctx.closePath();
        },
        '#e2dbc4',
        0.55,
      );
      path(
        () => {
          ctx.moveTo(30, -15);
          ctx.lineTo(35, -15);
          ctx.lineTo(30, -13.3);
          ctx.closePath();
        },
        shade,
        0,
      );
      path(
        () => {
          ctx.moveTo(-6, -15);
          ctx.lineTo(-8, -17.5);
          ctx.lineTo(-4, -17.5);
          ctx.lineTo(-1, -15);
          ctx.lineTo(-4, -12.5);
          ctx.lineTo(-8, -12.5);
          ctx.closePath();
        },
        '#ac493d',
        0.5,
      );
      fist(-9, -14.1);
    }
    ctx.restore();
  }
  // Frontier exteriors. Use the same static artwork for Canvas and Pixi bakes.
  function frontierSeed(e) {
    let seed = 17;
    for (const c of String(e.id || e.structure)) seed = (Math.imul(seed,31)+c.charCodeAt(0))>>>0;
    return seed;
  }
  const frontierPlants = new Set(['dead-tree','burned-log','ash-patch','wagon-wheel','patched-fence','barricade','frontier-palisade','regrowth-birch','regrowth-willow','pioneer-brush',
    'pioneer-grasses','dry-scrub']);
  function frontierScene(ctx,e,p) {
    const shop=e.structure==='frontier-workshop', refuge=e.kind==='rest';
    const kind=e.structure, forest=!kind && e.icon==='🌳', home=kind==='frontier-patched-house';
    if (!home && !shop && !refuge && !forest && !frontierPlants.has(kind)) return false;
    const seed=frontierSeed(e), ink='#302e29';
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.lineJoin=ctx.lineCap='round';
    function poly(color,points,edge=ink,width=1.25) {
      ctx.beginPath();
      ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
      if(edge){ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke();}
    }
    function stroke(color,width,...v) {
      ctx.beginPath();
      ctx.moveTo(v[0],v[1]);
      for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    function oval(color,x,y,w,h,angle=0) {
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
      ctx.fill();
    }
    if (kind==='dead-tree' || kind==='burned-log' || kind==='ash-patch') {
      // Fire scars range from standing snags to coppice and crumbling charcoal.
      oval('#493e3255',0,1,22,6);
      if(kind==='dead-tree' && seed%3){
        const h=38+seed%22;
        poly('#574437',[-12,3,-5,-7,-3,-h,0,-h+6,4,-h+2,3,-9,10,2,1,0,-3,4]);
        stroke('#927254',2,-5,-5,-1,-h+9);
        for(const side of [-1,1]){
          const y=side<0?-h*.48:-h*.71;
          stroke(ink,4,0,y,side*13,y-8,side*17,y-18);
          stroke('#8b6747',1.6,0,y-1,side*12,y-9,side*17,y-18);
        }
        if(seed%2 && frontierGroundRecoveryAt(e.x,e.y)>.18){
          for(const [x,y] of [[-14,-h*.48-12],[12,-h*.71-10],[0,-h+5]]){
            oval('#465e32',x,y,9,6);
            oval('#778b42',x-2,y-3,7,4);
            oval('#acb95d',x+1,y-5,4,2);
          }
        }
      }else if(kind==='burned-log' && seed%3){
        for(let j=0;j<5;j++){
          const h=5+(seed+j*7)%11;
          oval(j%2?'#526334':'#687942',j*8-16,-h/2,7,h/2,.13*j);
          oval('#95a45a',j*8-17,-h+2,5,2,-.15);
        }
      }else if(kind==='burned-log'){
        poly('#513b2c',[-19,-2,13,-13,19,-5,-15,6]);
        stroke('#292621',3,-12,-1,13,-10);
        oval('#ad8154',-16,2,5,6,-.6);
        oval('#654933',-16,2,3,4,-.6);
      }else {
        for(let j=0;j<8;j++)oval(j%2?'#66574b':'#433931',j*5-17,(seed+j*7)%9-5,2+j%4,1+j%3,.4*j);
      }
      if(kind!=='ash-patch'||seed%2)for(let j=0;j<9;j++){
        const x=j*4-17;
        oval(j%2?'#617439':'#91a456',x,-3-(seed+j*5)%6,2,5,(j%3-1)*.75);
      }
    }else if(kind==='wagon-wheel'){
      // Spare leaning against the repair cart.
      stroke('#533c28',5,-17,2,14,-8);
      oval(ink,0,-9,11,13);oval('#c09861',0,-9,9,11);oval('#564430',0,-9,7,9);
      for(let i=0;i<4;i++){
        const u=8*Math.cos(i*.785),v=10*Math.sin(i*.785);
        stroke('#d0a16a',1.7,-u,-9-v,u,-9+v);
      }
      oval('#aeb1a2',0,-9,3,3);
    }else if(kind==='patched-fence'||kind==='barricade'||kind==='frontier-palisade'){
      for(const y of [-4,-11])stroke('#92693e',3,-24,y-8,24,y+8);
      for(const x of [-23,0,23]){
        stroke(ink,5,x,x/3,x,x/3-15);
        stroke('#c49b67',3,x-1,x/3,x-1,x/3-15);
      }
    }else if (home || shop || refuge) {
      const hamlet=e.id==='minor'||e.id?.startsWith('settlement-minor'), choice=refuge?2:shop?1:seed%3;
      const siding=(hamlet?['#ae865d','#bb905e','#caab81']:['#e0c699','#bdcfba','#cfab77'])[choice];
      const roof=['#586671','#93513d','#626862'][choice], timber='#664732';
      if (refuge) { const scale=featureScale(e); ctx.scale(scale,scale); }
      else ctx.scale(home && choice===2 ? 1.34 : 1.2,1.2);
      ctx.translate(0,4);
      // Stone footings, side gable, shaded end wall and a boarded porch.
      poly('#766859',[-41,-6,11,11,42,0,42,-9,-41,-14]);
      poly('#927359',[11,6,42,-5,42,-37,26,-52,11,-27]);
      poly(siding,[-41,-11,11,6,11,-27,-41,-44]);
      for(let j=0;j<6;j++){
        stroke('#6b462b6e',.9,-40,-14-j*5,10,2-j*5);
        stroke('#47362a88',1,12,2-j*5,41,-8-j*5);
      }
      // Raise the eaves and continue the siding behind the porch ledger.
      poly(siding,[-41,-36,11,-19,11,-40,-41,-57],null);
      poly('#927359',[11,-19,42,-29,42,-49,26,-64,11,-39],null);
      stroke(ink,1.3,-41,-36,-41,-57,11,-40,11,-19);
      stroke(ink,1.3,42,-29,42,-49);
      ctx.save();ctx.translate(0,-12);
      // Chimney stands behind the ridge.
      poly('#96715b',[-26,-50,-26,-76,-16,-73,-16,-47]);
      poly('#715244',[-16,-73,-10,-76,-10,-49,-16,-47]);
      poly('#815d46',[-28,-75,-16,-71,-8,-75,-8,-80,-28,-80]);
      poly('#d3ad85',[-28,-80,-20,-84,-8,-80,-16,-76]);
      poly('#352921',[-24,-80,-20,-82,-12,-80,-16,-78],null);
      for(let i=0;i<3;i++)stroke('#d5af87',1,-24,-71+i*5,-18,-69+i*5);
      poly(roof,[-46,-43,-27,-70,27,-52,10,-24]);
      for(let j=1;j<=5;j++)stroke('#29272977',1,-46+j*3.2,-43-j*4.5,10+j*2.9,-24-j*4.6);
      for(let i=1;i<8;i++)stroke('#e7d4b72e',1,-46+7*i,-43+2.35*i,-27+6.75*i,-70+2.25*i);
      stroke(ink,4,-46,-43,10,-24,27,-52,46,-36);
      stroke('#edd3a1',1.7,-46,-44,10,-25,27,-53,46,-37);
      stroke('#c19366',2,-27,-70,27,-52);
      ctx.restore();
      for(const x of [-32,-6,26]){
        const y=x===26?-20:-14+x*.33;
        ctx.save();ctx.translate(x,y);ctx.transform(1,x===26?-.34:.33,0,1,0,0);
        ctx.fillStyle=timber;ctx.fillRect(-6,-8,12,16);
        ctx.fillStyle=choice===1?'#48635e':'#435451';ctx.fillRect(-4,-6,8,12);
        stroke('#e9d7ac',1,0,-6,0,6);stroke('#e9d7ac',1,-4,0,4,0);
        stroke('#ffe0ad',1.8,-6,7,6,7);ctx.restore();
      }
      poly(['#734436','#3b5954','#733c30'][choice],[-24,-7,-24,-27,-13,-23,-13,-3]);
      oval('#f7c477',-16,-12,1.2,1.2);
      const end=11;
      poly('#b78f66',[-41,-10,end,end/3+3,end-11,end/3+8,-52,-5]);
      // Fascia and side return meet the footings under the porch.
      poly('#765639',[-52,-5,end-11,end/3+8,end-11,end/3+12,-52,-1]);
      poly('#654a34',[end-11,end/3+8,end,end/3+3,end,end/3+7,end-11,end/3+12]);
      poly('#887463',[-32,0,-19,4,-25,8,-38,4]);
      poly('#645447',[-38,4,-25,8,-25,11,-38,7]);

      if(shop){
        poly('#352c29',[-39,-10,7,5,7,-9,-39,-24]);
        for(let j=0;j<3;j++)stroke('#b38456',3,-37,-9-j*3,-10,-1-j*3);
        stroke('#838882',3,-5,-6,3,-4);
        stroke('#c28e56',2,-2,-1,0,-9);
        stroke(timber,3,-25,2,-25,-18);
      }
      // Use the same slope for the deck, lintel and every post.
      for(const x of [-51,end-10]){
        stroke(ink,4,x,11+x/3,x,-28+x/3);
        stroke('#d7b787',2,x,11+x/3,x,-28+x/3);
      }
      poly(roof,[-42,-51,end,-37+end/3,end-10,-28+(end-10)/3,-52,-28-52/3]);
      for(let x=-38;x<end;x+=8)stroke('#ede1bd52',1,x,-37+x/3,x-10,-28+(x-10)/3);
      stroke('#edcb90',2,-52,-28-52/3,end-10,-28+(end-10)/3);
      if(home && choice===2){
        stroke(timber,3,-17,-1,-2,4);
        for(let i=-16;i<0;i+=4)stroke(timber,1.6,i,i/3+4,i,i/3+11);
      }
      ctx.save();ctx.translate(0,-12);
      if(refuge){
        // A roof lantern and lit porch distinguish the two occupied refuges.
        poly('#dbb877',[-13,-53,0,-49,0,-64,-13,-68]);
        poly('#846447',[0,-49,10,-53,10,-68,0,-64]);
        poly('#475851',[-16,-68,-2,-81,13,-68,0,-62]);
        stroke('#614934',3,-9,-61,-9,-55,-4,-54,-4,-60);
        ctx.translate(0,12);
        stroke(ink,2,-27,-22,-27,-16);
        poly('#ffd88d',[-30,-16,-24,-16,-25,-11,-29,-11]);
        stroke(ink,1.5,-31,-16,-27,-19,-23,-16);
        stroke(timber,2,-48,-1,-48,-15);
      }else if(!hamlet && !shop && choice===0){
        // A small attic dormer on the finished town homes.
        poly(siding,[-23,-43,-8,-38,-8,-50,-15,-59,-23,-54]);
        poly('#524c43',[-8,-38,-1,-48,-1,-51,-8,-50]);
        stroke(ink,3,-25,-54,-15,-60,-6,-49);
        stroke('#ddc599',1.2,-25,-55,-15,-61,-6,-50);
        stroke('#385258',5,-16,-51,-16,-45);
      }
      if(home && choice===1 && (hamlet || seed%2===0)){
        // Projecting cross gable over the entry of the narrow porch plan.
        poly('#81402e',[-38,-42,-23,-65,-9,-70,5,-47,-10,-32]);
        poly(siding,[-38,-42,-23,-65,-10,-32]);
        stroke(ink,4,-40,-42,-23,-66,-8,-31);
        stroke('#f2ce9a',2,-40,-43,-23,-67,-8,-32);
        stroke(timber,3,-23,-57,-23,-40);
        stroke(timber,2,-29,-48,-17,-44);
      }
      ctx.restore();
      if(hamlet)stroke('#ddb782',2.6,36,-6,36,-31);
    } else {
      // Preserve the old scene IDs. Dry sites use the oak/hickory crown
      // even when a previous pass assigned a waterside tree there.
      const bank=Math.abs(e.x-1450)<225;
      const willow=bank && kind==='regrowth-willow', birch=bank && kind==='regrowth-birch';
      const green=forest ? frontierGroundRecoveryAt(e.x,e.y) : 0;
      const cedar=forest && e.x<325 && e.y>1850 && e.y<2370, raw=forest && green<.11;
      const tree=forest||kind==='regrowth-willow'||kind==='regrowth-birch';
      const colors=raw?['#3f4333','#62633d','#93824b']:willow?['#345244','#577653','#91a961']:
        birch?['#40593a','#76924a','#b8bd61']:cedar?['#243f35','#3b6150','#64825b']:
        seed%2?['#334633','#57743d','#92a751']:['#3b4934','#6b7c40','#a8ab58'];
      // Break up the canopy edge with uneven lobes. Keep a single shadow
      // from the world painter, so faded foliage never doubles its footprint.
      let state=seed;
      const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
      const tuft=(x,y,w,h)=>{
        const tilt=random()-.5;
        oval(colors[0],x,y,w,h,tilt);
        for(let j=0;j<5;j++){
          const dx=(j-2)*.39;
          const top=y+h*(Math.abs(dx)*.66-.63+random()*.31);
          oval(colors[1],x+w*dx,top,w*.43,h*(.5+random()*.45),tilt);
          if(j<3)oval(colors[2],x+w*(dx-.07),top-h*.49,w*.31,h*.28,tilt-.14);
        }
      };
      if(tree){
        const young=forest && seed%4===2;
        const k=(1.2+(seed%7)*.04)*(young ? .66 : raw ? .91 : 1);
        ctx.scale(k,k);
        ctx.translate(0,8);
        const bark=birch?'#ab8058':raw?'#675041':'#856748';
        poly(bark,[-10,3,-4,-5,-3,-49,2,-52,4,-6,10,3,1,0,-2,4,-4,0]);
        stroke('#41382d',1,2,-3,0,-33);
        for(let i=0;!cedar && i<4;i++){
          const side=i%2?1:-1,y=-15-i*7;
          stroke(ink,4,0,y,side*13,y-11,side*16,y-20);
          stroke(bark,2,0,y,side*13,y-11,side*16,y-20);
          if(birch)stroke('#605643',1.5,-3,y+7,0,y+7);
        }
        if(cedar){
          // Close, tapered sprays distinguish redcedar from the broad hardwood crowns.
          for(let i=0;i<6;i++){
            const w=18-i*2.4,y=-20-9*i;
            tuft((random()-.5)*6,y,w,10);
            oval(colors[1],-w*.4,y-7,3,9,-.36);
            oval(colors[1],w*.55,y-5,3,10,.31);
          }
        }else{
          const w=birch?13:raw?14:18;
          for(let i=0;i<7;i++){
            const x=[-16,14,1,-12,12,0,-2][i]+random()*10-5,
              y=[-34,-37,-39,-49,-52,-59,-65][i]+random()*9;
            if((young && (i===1 || i===4)) || (i===5 && seed%2))continue;
            if(willow)for(let j=-2;j<=2;j++)oval(j%2?colors[1]:colors[2],x+j*5,y+7,2,11+(i+j+2)%6,.08*j);
            tuft(x,y,w-(i%3),w*.74);
          }
        }
      }else{
        ctx.translate(0,5);
        if(kind==='pioneer-brush')for(let j=-1;j<=1;j++)tuft(j*9,-6-(1-Math.abs(j))*5,8,6);
        for(let j=0;j<12;j++){
          const x=j*3-17,h=4+(seed+j*13)%10,y=j%4-2;
          stroke(kind==='dry-scrub'?'#b29761':j%2?'#96a557':'#566735',1.5,x,y,x+(j%5-2)*2,y-h);
        }
      }
    }
    ctx.restore();
    return true;
  }
  function draw(ctx, e, p, region = 0, rescued = false, ambientLayer = null) {
    if (region===3 && (e.renderKind==='prop' ||
      (e.renderKind==='npc' && e.kind==='rest' && ['rest','minor'].includes(e.id))) &&
      frontierScene(ctx,e,p)) return;
    if (region === 0 && e.gardenAsset) return GreenwoodLandscape.drawEstateAsset(ctx,e,p,drawDarkLordProfile);
    // The separate currency recovery bundle keeps its existing artwork.
    if(e.kind==='bundle'&&!e.treasuryRecovery&&/^bundle-\d+$/.test(e.id)){
      ctx.save();ctx.translate(p.x,p.y+9);treasuryCoffer(ctx,region,false,(region===0||region===1)&&e.index===1);ctx.restore();return;
    }
    if(e.watchExit)return;
    if(e.portArt)return art_splitart(ctx,e,p,region)
    if(e.bivouac){art_timber(ctx,p,region,e.bivouac);return}
    if(e.picket){art_detail.draw(ctx,e,p,region);return}
    if(e.works){
      // Wall collision runs to the pier axis. Stop the painted course at
      // the masonry face, shifting the midpoint to keep the far joint fixed.
      const hold=e.belt==='stronghold-stalker-cinder-hold-wall-';
      if(region===3 && (hold || e.belt==='mini-wall-field-warlord-') && e.works.length){
        const alongY=e.works.flip, u=alongY?e.y:e.x;
        const [lo,hi,gate]=hold ? (alongY?[1950,2430,2160]:[1650,2160])
          : (alongY?[1340,1845,1590]:[2240,2850]);
        const end=e.works.length/2+1;
        const inset=u-lo<end?23:hi-u<end?-23:
          gate && (hold?e.x===1650:true) && Math.abs(u-gate)<end+(hold?60:72.5)
          ? Math.sign(u-gate)*20 : 0;
        if(inset){
          art_cast(ctx,{x:p.x+(alongY?-.38:.38)*inset,y:p.y+.135*inset},
            region,{...e.works,length:e.works.length-Math.abs(inset)});
          return;
        }
      }
      art_cast(ctx,p,region,e.works);return;
    }
    if (e.structure === 'watchpost' && region >= 3) {
      // Only the freestanding timber posts. Tents and wall towers have separate scales.
      ctx.save();
      ctx.translate(p.x, p.y);
      const guardroom = e.id==='frontier-layout-emberwatch-livelihood-5';
      ctx.scale(.75,.75);
      art_timber(ctx, { x: 0, y: 0 }, region,false,guardroom);
      ctx.restore();
      return;
    }
    const originalDefense = e.greenwoodWall || e.stronghold==='skeleton-watch' || ['stockade','palisade','frontier-palisade','patched-fence'].includes(e.structure) || e.marchSpan || e.marchRail || e.id==='mini-field-mire';
    if (!originalDefense) {
      if(region===2 && art_mount.draw(ctx,e,p,region))return;
      if(region!==2 && art_heraldstone(ctx,e,p,region))return;
      if(art_detail.draw(ctx,e,p,region))return;
      if(region===2&&art_iron_art.draw(ctx,e,p))return;
    }
    if (region === 1 && e.renderKind === 'prop' && e.x > 150 && e.x < 1180) {
      const bank = R.drainageBanks(e.x);
      if (Math.abs(e.y-bank.y) < bank.width && (e.icon === '🌲' || e.structure === 'march-stilt-house')) {
        ctx.save();
        ctx.strokeStyle = '#a2cdbb99';
        ctx.lineWidth = 1.4;
        const house = e.structure === 'march-stilt-house';
        for (const dx of house ? [-37, 37] : [0]) {
          for (const w of house ? [15, 22] : [27, 38]) {
            ctx.beginPath();
            ctx.ellipse(p.x+dx,p.y+15,w,w*.24,0,0.08,2.95);
            ctx.stroke();
          }
          if (house) {
            ctx.fillStyle = '#67553e';
            ctx.fillRect(p.x+dx-3,p.y-4,6,20);
          }
        }
        ctx.restore();
      }
    }
    if (region === 1 && e.renderKind === 'prop' && (e.marchSpan || e.marchRail)) {
      const span=e.marchSpan,dx=span?span.b.x-span.a.x:e.marchRail===2?0:50,dy=span?span.b.y-span.a.y:e.marchRail===2?50:0;
      const w=.76*(dx-dy),h=.27*(dx+dy),length=Math.hypot(w,h);
      const posts=Math.max(2,Math.ceil(length/8)),high=46;
      const path=(points,fill,edge='#25312d',width=1.1)=>{
        ctx.beginPath();
        points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
        ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()
      };
      ctx.save();ctx.translate(p.x,p.y+10);
      path([[-w/2,-h/2],[w/2,h/2],[w/2+9,h/2+6],[-w/2+9,-h/2+6]],"#25312d77","#25312d55");
      for(let i=0;i<posts;i++){
        const t=(h<0?-1:1)*((i+.5)/posts-.5),x=w*t,y=h*t;
        const k=high+(i%2?0:3),r=Math.max(5,Math.abs(w)/posts*.55);
        path([[x-r,y],[x-r,y-k],[x,y-k-6],[x+r,y-k],[x+r,y]],i%2?'#816748':'#907553');
        path([[x,y-k-6],[x+r,y-k],[x+r,y],[x+r*.4,y]],"#604f38","#544938",.7);
        path([[x-r+2,y-k],[x-r+2,y-2]],null,'#b09972',1);
      }
      for(const y of [-high*.7,-4]){
        const ends=[[-w/2,y-h/2],[w/2,y+h/2]];
        path(ends,null,'#39372c',5);path(ends,null,'#a18762',2.6)
      }
      if(!span)for(let i=0;i<4;i++){const x=w*(i/4-.5),y=h*(i/4-.5);for(const d of [1,-1])path([[x,y-18+d*13],[x+w/4,y+h/4-18-d*13]],null,"#b8ae83",1)}
      ctx.restore();return;
    }
    if (region === 1 && e.id !== 'mire-nests' && marches.draw(ctx, e, p)) return;
    if (archiveArt.draw(ctx, e, p)) return;
    if (e.furnishingZone && e.renderKind === 'prop')
      return drawFurnishing(ctx, e, p, e.furnishingZone);
    // Optional bake-time separation of original animal pixels from their home.
    // The normal Canvas artist takes the unchanged direct path.
    let paintingAmbient = false;
    if (ambientLayer?.mode === 'part') {
      const target = ctx;
      const paintMethods = new Set([
        'fill',
        'stroke',
        'fillRect',
        'strokeRect',
        'drawImage',
        'fillText',
        'strokeText',
      ]);
      ctx = new Proxy(target, {
        get(object, key) {
          const value = object[key];
          if (paintMethods.has(key))
            return (...args) => {
              if (paintingAmbient) return value.apply(object, args);
            };
          return typeof value === 'function' ? value.bind(object) : value;
        },
        set(object, key, value) {
          object[key] = value;
          return true;
        },
      });
    }
    if (region === 0 && e.renderKind === 'prop' && e.greenwoodInteriorAsset) {
      GreenwoodInteriors.draw(ctx, e, p);
      return;
    }
    if (region === 0 && e.renderKind === 'prop' && e.greenwoodWall) {
      GreenwoodLandscape.drawWall(ctx, e, p);
      return;
    }
    if(region===0 && e.renderKind==='prop' && ['fruit-tree','bush','sapling','reeds'].includes(e.structure))return greenPlant(ctx,p.x,p.y,e.id,e.structure);
    if (region === 0 && e.renderKind === 'prop' && e.greenwoodNature) {
      if(e.greenwoodNature==='understory' && Math.hypot(e.x-1030,e.y-2300)<100)
        return greenPlant(ctx,p.x,p.y,e.id,'sedge');
      GreenwoodLandscape.drawNature(ctx, e, p);
      return;
    }
    if (region === 0 && e.renderKind === 'prop' && e.greenwoodFacility) {
      GreenwoodLandscape.drawFacility(ctx, e, p);
      return;
    }
    // A Charmed ally always keeps its canonical species silhouette, abroad too.
    if (e?.renderKind === 'ally' && e.charmOrigin)
      e = { ...e, species: e.charmOrigin.species, ranged: e.charmOrigin.role === 'archer' };
    if (e.renderKind === 'prop' && e.miningFacility) {
      Highlands.drawMining(ctx, e, p);
      return;
    }
    if (region === 2 && e.renderKind === 'prop' && e.highlandsNature) {
      Highlands.drawNature(ctx, e, p);
      return;
    }
    if (e.type === 'pet' && !Object.hasOwn(R.petCompanions, e.petFamily)) return;
    if (e.kind === 'landmark' && e.id?.startsWith('bridge-')) return; // The full deck is drawn in world space.
    ctx.save();
    ctx.translate(p.x, p.y);
    const scale =
      featureScale(e) > 1 && Number.isFinite(e.visualScale) && e.visualScale > 0
        ? e.visualScale
        : 1;
    if (scale !== 1) ctx.scale(scale, scale);
    if(region===3 && (e.id?.startsWith('frontier-landing-') || e.id==='world-life-habitat-13' || e.id==='frontier-layout-bastion-cordon-39'))
      ctx.scale(e.structure==='roost'?1.4:1.22,e.structure==='roost'?1.4:1.22);
    if (e.mountedCrownRider) ctx.scale(mountedPatrolScale, mountedPatrolScale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ink = '#25312d',
      bone = '#e7ddbf',
      steel = '#9eafb6',
      gold = '#d3b46c',
      skin = '#dfb18b';
    const materialRoundness = contourRadius(e);
    const tracePoly = (v, radius = 0) => {
      ctx.beginPath();
      if (!radius) v.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      else {
        for (let j = 0; j < v.length; j++) {
          const p = v[j],
            before = v[(j + v.length - 1) % v.length],
            after = v[(j + 1) % v.length],
            d1 = Math.hypot(before[0] - p[0], before[1] - p[1]),
            d2 = Math.hypot(after[0] - p[0], after[1] - p[1]),
            r = Math.min(radius, d1 * 0.3, d2 * 0.3),
            entry = [
              p[0] + ((before[0] - p[0]) / Math.max(1, d1)) * r,
              p[1] + ((before[1] - p[1]) / Math.max(1, d1)) * r,
            ],
            exit = [
              p[0] + ((after[0] - p[0]) / Math.max(1, d2)) * r,
              p[1] + ((after[1] - p[1]) / Math.max(1, d2)) * r,
            ];
          j ? ctx.lineTo(...entry) : ctx.moveTo(...entry);
          ctx.quadraticCurveTo(...p, ...exit);
        }
      }
      ctx.closePath();
    };
    const poly = (v, c) => {
      ctx.fillStyle = c;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      tracePoly(v, materialRoundness);
      ctx.fill();
      ctx.stroke();
    };
    const fillPoly = (v, c, a = 1) => {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = c;
      tracePoly(v, materialRoundness);
      ctx.fill();
      ctx.restore();
    };
    const softPoly = (vertices, color, radius = 3) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      tracePoly(vertices, radius);
      ctx.fill();
      ctx.stroke();
    };
    const softRect = (x, y, w, h, color, radius = 3) =>
      softPoly(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        color,
        radius,
      );
    const rect = (x, y, w, h, c) =>
      poly(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        c,
      );
    const oval = (x, y, rx, ry, c) => {
      ctx.fillStyle = c;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    const fillOval = (x, y, rx, ry, c, a = 1) => {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const line = (v, c, w = 2) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      v.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const eye = (x, y, c = '#f5df9a') => rect(x, y, 2, 2, c);
    const hash = (value) => {
      let h = 2166136261 >>> 0;
      for (const ch of String(value || '')) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    };
    const variant = hash(e.id || e.name || e.species || e.family || e.kind || 'azeroth'),
      flip = variant & 1 ? -1 : 1;
    const glint = (x, y, c = '#f3d690', r = 2) => {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    function wildProp() {
      if (e.icon === '🪨' || region === 4) {
        rockPiece(0, 9, 25, 34, region === 4);
        line(
          [
            [-12, -14],
            [-3, -5],
            [7, -9],
          ],
          region === 4 ? '#ad91b0' : '#bbc2a4',
          1,
        );
        if (region === 0) foliage(-14, 8, 8, 5, '#7e9160');
        return;
      }
      const jitter = ((variant >>> 3) % 7) - 3;
      ctx.save();
      ctx.translate(jitter * 0.4, 0);
      if (region === 3) craftedDecoration('dead-tree');
      else tree(region === 2 ? 'pine' : region === 1 ? 'willow' : 'sapling');
      ctx.restore();
    }

    function enemyFinish() {
      switch (e.species) {
        case 'goblin':
          rect(-9, -14, 18, 5, '#6d5138');
          fillPoly(
            [
              [-9, -14],
              [0, -14],
              [0, -9],
              [-9, -9],
            ],
            '#2e3427',
            0.2,
          );
          for (const x of [-6, 0, 6]) glint(x, -11, x === 0 ? '#d4b46b' : '#98825b', 1);
          line(
            [
              [-7, -25],
              [-3, -24],
            ],
            '#e2d99d',
            1,
          );
          line(
            [
              [3, -24],
              [7, -25],
            ],
            '#e2d99d',
            1,
          );
          rect(-5, -3, 5, 5, '#785b40');
          if (e.ranged)
            line(
              [
                [-13, -7],
                [-18, 8],
              ],
              '#5f4634',
              3,
            );
          break;
        case 'skeleton':
          for (const y of [-12, -7, -2])
            line(
              [
                [-7, y],
                [7, y],
              ],
              '#c9bea5',
              1,
            );
          line(
            [
              [-6, -16],
              [5, -16],
            ],
            '#fff2cf',
            1,
          );
          fillOval(-2, -29, 7, 7, '#fff4d2', 0.08);
          if (e.guard && !e.ranged) {
            const rim='#cbd7db', field='#405064', stone='#ffb764';
            ctx.save();ctx.translate(-13,-8);
            poly([[-6,-7],[0,-10],[6,-7],[5,4],[0,10],[-5,4]],'#292629');
            fillPoly([[-5,-6],[0,-9],[5,-6],[4,4],[0,9],[-4,4]],rim);
            fillPoly([[-4,-5],[0,-7],[4,-5],[3,3],[0,7],[-3,3]],field);
            fillPoly([[0,-5],[3,0],[0,4],[-3,0]],stone);
            fillPoly([[0,-4],[0,2],[-2,0]],'#fff1bd');
            ctx.restore();
          }
          glint(-3, -28, '#e7c56f', 1.4);
          glint(3, -28, '#e7c56f', 1.4);
          break;
        case 'wolf':
          line(
            [
              [-16, -14],
              [-8, -9],
              [0, -15],
              [8, -9],
            ],
            '#667873',
            2,
          );
          line(
            [
              [-28, -14],
              [-18, -18],
              [-7, -15],
            ],
            '#c4c6ad',
            1.4,
          );
          line(
            [
              [8, -12],
              [20, -16],
              [29, -12],
            ],
            '#bfc4ab',
            1.2,
          );
          for (const x of [-15, -5, 7, 17])
            line(
              [
                [x, 2],
                [x + flip * 2, 11],
              ],
              '#d6cfb0',
              1,
            );
          break;
        case 'mireling':
          for (let x = -14; x < 17; x += 8)
            poly(
              [
                [x, -9],
                [x + 3, -15],
                [x + 7, -9],
              ],
              e.ranged ? '#68725a' : '#52684f',
            );
          for (const x of [-14, -4, 6, 16])
            fillOval(x, 0, 3, 2, e.ranged ? '#d2b786' : '#b2c28e', 0.18);
          for (const x of [17, 25, 33]) glint(x, -5, e.ranged ? '#efbc75' : '#d8cf8c', 1);
          if (e.ranged) {
            line(
              [
                [-18, -8],
                [10, 7],
              ],
              '#8d7352',
              3,
            );
            rect(-3, -3, 9, 8, '#745d45');
            line(
              [
                [20, -8],
                [34, -5],
              ],
              '#c2a97c',
              2,
            );
          }
          break;
        case 'reedbeast':
          line(
            [
              [-14, -4],
              [-6, 3],
              [3, -4],
              [11, 3],
            ],
            '#65794f',
            2,
          );
          for (const x of [-18, 18])
            line(
              [
                [x, 8],
                [x + flip * 5, 15],
              ],
              '#4e674a',
              3,
            );
          if (e.hybrid) glint(13, -2, '#b9d6b4', 1.8);
          break;
        case 'ogre':
          // Species detail and loadout are kept together in ogreBody.
          break;
        case 'orc':
          // Anatomy, clothing and equipment are one layered species drawing.
          break;
        case 'archer':
          // The body owns its single leather back quiver.
          break;
        case 'crownguard':
          if (e.ranged) break;
          poly(
            [
              [-13, -35],
              [0, -47],
              [13, -35],
              [8, -31],
              [-8, -31],
            ],
            '#7b6877',
          );
          fillPoly(
            [
              [-13, -35],
              [0, -47],
              [0, -32],
              [-8, -31],
            ],
            '#302d3b',
            0.24,
          );
          line(
            [
              [-8, -17],
              [8, -17],
            ],
            '#c4ae7a',
            2,
          );
          line(
            [
              [-10, -13],
              [10, -5],
            ],
            '#d6c39a',
            1,
          );
          for (const x of [-7, 7]) glint(x, -29, '#d9a87c', 1);
          break;
        case 'ashbeast':
          for (const [x, y] of [
            [-9, -2],
            [2, 4],
            [12, -5],
          ])
            line(
              [
                [x - 3, y],
                [x + 3, y - 4],
              ],
              e.ranged ? '#f0b070' : '#e0a06a',
              1.5,
            );
          for (const x of [-22, 22]) glint(x, -13, e.ranged ? '#ffd08a' : '#efb071', 1.5);
          if (e.ranged) {
            poly(
              [
                [-11, -9],
                [-3, -17],
                [4, -12],
                [11, -18],
                [17, -8],
                [8, -4],
                [-7, -4],
              ],
              '#695466',
            );
            for (const x of [-9, 0, 9]) glint(x, -8, '#df8b5f', 1.5);
          }
          break;
        case 'wraith':
        case 'stalker':
          ctx.save();
          ctx.globalAlpha = 0.35;
          for (const x of [-12, 0, 12])
            oval(x, 7, 8, 4, e.species === 'stalker' ? '#8d6670' : '#8db7b1');
          ctx.restore();
          glint(0, -24, e.species === 'stalker' ? '#e2a0a4' : '#c6eee2', 2);
          break;
      }
      if (e.guard) {
        line(
          [
            [-13, 8],
            [0, 12],
            [13, 8],
          ],
          '#a49573',
          1.5,
        );
        rect(-3, -21, 6, 3, '#b6a373');
      }
    }
    function militaryRingleaderFinish() {
      switch (e.species) {
        case 'crownguard':
          // Crown officers keep the same uniform and body size; rank is shown through a crested helm, command sash and gold-edged pauldrons.
          poly(
            [
              [-11, -38],
              [-7, -49],
              [0, -55],
              [8, -48],
              [12, -38],
              [7, -41],
              [-7, -41],
            ],
            '#806177',
          );
          poly(
            [
              [-2, -55],
              [0, -64],
              [3, -55],
            ],
            '#d1ae72',
          );
          for (const side of [-1, 1])
            poly(
              [
                [side * 10, -18],
                [side * 22, -20],
                [side * 18, -9],
                [side * 9, -8],
              ],
              '#8e858b',
            );
          line(
            [
              [-10, -15],
              [10, 1],
            ],
            '#c39a67',
            4,
          );
          for (const y of [-10, -4, 2])
            line(
              [
                [10, y],
                [19, y - 2],
              ],
              '#d9bf83',
              1.5,
            );
          line(
            [
              [22, -29],
              [22, 10],
            ],
            '#a58a65',
            3,
          );
          poly(
            [
              [24, -27],
              [38, -23],
              [24, -15],
            ],
            '#76586e',
          );
          break;
        case 'orc':
          // The shared Orc body owns the officer's armor and open-faced crest.
          break;
        case 'archer':
          if (region === 3) break; // Rank is sewn into the field uniform.
          // Raider-archer leaders stay recognizably archers but gain a command hood crest, sash and marked quiver.
          poly(
            [
              [-10, -35],
              [-5, -47],
              [0, -52],
              [6, -46],
              [11, -35],
              [5, -39],
              [-5, -39],
            ],
            '#6f554e',
          );
          poly(
            [
              [0, -52],
              [3, -59],
              [6, -51],
            ],
            '#c8a16c',
          );
          line(
            [
              [-10, -15],
              [8, -2],
            ],
            '#c39b67',
            3,
          );
          rect(-19, -5, 8, 10, '#7b5c45');
          for (const y of [-26, -20, -14])
            line(
              [
                [-22, y],
                [-13, y - 5],
              ],
              '#e4c98c',
              1.5,
            );
          poly(
            [
              [-24, -30],
              [-18, -35],
              [-12, -29],
            ],
            '#a36959',
          );
          break;
      }
      ctx.save();
      ctx.globalAlpha = 0.38;
      ctx.strokeStyle = '#d4b36f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 11, 25, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    function captainFinish() {
      if (!(e.captain || e.roomCaptain)) return;
      switch (e.captainVisualIdol || e.captainMentor) {
        case 'thorn':
          // Goblin disciple: wolf trophies and claw marks, but still unmistakably goblin.
          poly(
            [
              [-14, -18],
              [-19, -28],
              [-11, -26],
              [-6, -18],
            ],
            '#8f8063',
          );
          for (const [x, y] of [
            [-8, -8],
            [0, -10],
            [8, -8],
          ])
            poly(
              [
                [x - 2, y],
                [x, y - 5],
                [x + 2, y],
              ],
              bone,
            );
          line(
            [
              [-10, -3],
              [9, 2],
            ],
            '#5f7b50',
            2,
          );
          line(
            [
              [-8, 1],
              [11, 6],
            ],
            '#5f7b50',
            2,
          );
          glint(14, -16, '#d9c173', 1.5);
          break;
        case 'mire':
          // Mireling disciple: heavier jaw-band and Mirejaw-like dorsal trophies, no foreign anatomy.
          for (const x of [-16, -5, 6])
            poly(
              [
                [x, -8],
                [x + 5, -18],
                [x + 10, -8],
              ],
              '#7c765b',
            );
          line(
            [
              [16, -7],
              [35, -5],
            ],
            '#b9aa78',
            2,
          );
          for (const x of [19, 27, 35]) glint(x, -3, '#d9c984', 1.2);
          break;
        case 'ridge':
          // Horned humanoid disciple; ordinary Treasury Wolf guards keep their bodies.
          rect(-16, -24, 32, 7, '#938b78');
          for (const x of [-11, 0, 11]) rect(x - 3, -24, 6, 6, '#6f7470');
          glint(0, -22, '#d9c984', 1.2);
          break;
        case 'darklord':
          // Dreadmaw preserves his original Dark Lord fanboy identity even though Cindermaw is now his combat mentor: obsidian harness and Crown sigil on the Ash-beast carapace.
          poly(
            [
              [-16, -9],
              [-7, -18],
              [0, -12],
              [7, -18],
              [16, -9],
              [10, -3],
              [-10, -3],
            ],
            '#51495c',
          );
          poly(
            [
              [0, -16],
              [5, -10],
              [0, -4],
              [-5, -10],
            ],
            '#9f79aa',
          );
          line(
            [
              [-11, 2],
              [0, 7],
              [11, 2],
            ],
            '#b39272',
            2,
          );
          for (const x of [-18, 18]) glint(x, -12, '#d29ab5', 1.5);
          break;
        case 'warlord':
          // Cinder's imitation kit and inspection ledger are integrated in orcBody.
          break;
      }
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#e0b96f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 11, 25, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    function bossPolish(family, completeArmor = false) {
      switch (family) {
        case 'thorn':
          for (const side of [-1, 1]) {
            line(
              [
                [side * 10, -23],
                [side * 19, -40],
                [side * 27, -45],
              ],
              '#79664c',
              3,
            );
            line(
              [
                [side * 19, -39],
                [side * 30, -35],
              ],
              '#79664c',
              2,
            );
          }
          for (const x of [-18, -8, 4, 15])
            poly(
              [
                [x, -8],
                [x + 4, -14],
                [x + 8, -7],
              ],
              '#58704b',
            );
          break;
        case 'mire':
          for (let x = -18; x < 20; x += 9)
            poly(
              [
                [x, -11],
                [x + 4, -22],
                [x + 9, -10],
              ],
              '#53694f',
            );
          for (const x of [21, 29, 37])
            poly(
              [
                [x, 0],
                [x + 3, 4],
                [x + 6, 0],
              ],
              bone,
            );
          line(
            [
              [-22, 4],
              [18, 5],
            ],
            '#4d604b',
            2,
          );
          break;
        case 'crypt':
          poly(
            [
              [-17, -42],
              [-10, -49],
              [-4, -44],
              [0, -52],
              [5, -44],
              [12, -50],
              [18, -42],
            ],
            '#8c826e',
          );
          for (const y of [-13, -6])
            line(
              [
                [-13, y],
                [13, y],
              ],
              '#c9bea8',
              2,
            );
          line(
            [
              [18, -2],
              [31, 11],
            ],
            '#7f7665',
            2,
          );
          break;
        case 'archive':
          ctx.save();
          ctx.globalAlpha = 0.45;
          for (const r of [27, 34]) {
            ctx.strokeStyle = '#8fc8c5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 7, r, r * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          for (const x of [-11, 0, 11]) oval(x, -11, 2, 3, '#9eb8a8');
          break;
        case 'ridge':
          poly(
            [
              [-22, -19],
              [-31, -24],
              [-28, -10],
              [-18, -8],
            ],
            '#9b9487',
          );
          poly(
            [
              [18, -19],
              [30, -24],
              [28, -9],
              [18, -8],
            ],
            '#83796e',
          );
          line(
            [
              [-10, -35],
              [0, -43],
              [10, -35],
            ],
            '#d2c8a5',
            2,
          );
          for (const x of [24, 31]) glint(x, -31, '#e1d6b0', 1);
          break;
        case 'mine':
          for (const [x, y] of [
            [-12, -27],
            [0, -18],
            [12, -28],
            [-7, -5],
            [9, 0],
          ]) {
            line(
              [
                [x - 4, y + 4],
                [x, y - 4],
                [x + 4, y + 4],
              ],
              '#e7c97e',
              1.7,
            );
            glint(x, y, '#f2d58b', 1);
          }
          poly(
            [
              [-29, -20],
              [-36, -29],
              [-25, -31],
            ],
            '#a5afa3',
          );
          poly(
            [
              [29, -18],
              [36, -27],
              [25, -30],
            ],
            '#a5afa3',
          );
          break;
        case 'warlord':
          // Complete Warlord kit is drawn with the shared Orc anatomy.
          break;
        case 'abyss':
          for (const side of [-1, 1]) {
            line(
              [
                [side * 8, -42],
                [side * 16, -60],
              ],
              '#d6c2a3',
              2.5,
            );
            poly(
              [
                [side * 7, -17],
                [side * 14, -25],
                [side * 20, -15],
              ],
              '#8f617c',
            );
          }
          for (const y of [-18, -9, 0])
            line(
              [
                [-7, y],
                [7, y],
              ],
              '#d6a98d',
              2,
            );
          break;
        case 'citadel':
          if (completeArmor) break;
          for (const y of [-21, -12, -3])
            line(
              [
                [-15, y],
                [15, y],
              ],
              '#b2c0bc',
              2,
            );
          for (const x of [-18, 18])
            poly(
              [
                [x, -11],
                [x + (x < 0 ? -8 : 8), -18],
                [x + (x < 0 ? -7 : 7), -5],
              ],
              '#8fa3a4',
            );
          glint(0, -15, '#ffc97a', 3);
          break;
        case 'darklord':
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = '#bb8cc0';
          for (const r of [25, 33]) {
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 6, r, r * 0.28, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
          for (const [x, y] of [
            [-10, -17],
            [0, -9],
            [10, -17],
          ])
            poly(
              [
                [x - 3, y],
                [x, y - 5],
                [x + 3, y],
                [x, y + 5],
              ],
              '#b78ab8',
            );
          line(
            [
              [19, -22],
              [27, -2],
            ],
            '#dbc5dd',
            2,
          );
          break;
      }
      if (e.form === 'true') {
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = '#f1d28a';
        ctx.lineWidth = 2;
        for (const r of [31, 39]) {
          ctx.beginPath();
          ctx.ellipse(0, 11, r, r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        for (const x of [-24, 24]) glint(x, -34, '#f6df9f', 2);
      }
    }
    function sword(x, y) {
      poly(
        [
          [x, y],
          [x + 3, y - 25],
          [x + 6, y],
          [x + 3, y + 3],
        ],
        steel,
      );
      line(
        [
          [x - 3, y + 3],
          [x + 9, y + 3],
        ],
        gold,
        3,
      );
      line(
        [
          [x + 3, y + 3],
          [x + 3, y + 11],
        ],
        '#75573c',
        3,
      );
    }
    function shield(x, y, c) {
      if((e.renderKind==='enemy'&&!e.neutral&&(/crown|guard|soldier|knight/i.test([e.species,e.name].join(' '))||e.stronghold||e.mini))||e.crownTroop||e.structure==='citadel-muster'||e.structure==='crown-armory'||c==='#74434e'||c==='#776174'){
        art_insignia.shield(ctx,(a,h)=>[x+a,y-h],0,.76);return
      }
      poly(
        [
          [x - 8, y - 8],
          [x + 8, y - 8],
          [x + 7, y + 7],
          [x, y + 14],
          [x - 7, y + 7],
        ],
        c,
      );
      line(
        [
          [x, y - 6],
          [x, y + 9],
        ],
        gold,
      );
    }
    function bow(x, y) {
      line(
        [
          [x, y - 19],
          [x + 8, y - 11],
          [x + 10, y],
          [x + 7, y + 12],
          [x, y + 19],
        ],
        '#ba9562',
        3,
      );
      line(
        [
          [x, y - 19],
          [x, y + 19],
        ],
        '#e9d7ac',
        1,
      );
      line(
        [
          [x - 6, y],
          [x + 17, y],
        ],
        '#c5bb95',
        1.5,
      );
    }
    // Art construction helpers: articulated bodies and tailored equipment.
    // All coordinates are presentation-local; no actor/state/collision is changed.
    function shaped(color, trace, width = 1.2) {
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.beginPath();
      trace();
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    function expressionLips(x, y, warm, wry, tone) {
      // A tapered upper lip with a cupid's bow and a rounded lower lip.
      // Both follow the existing expression curve; the old mouth is not painted.
      const point = (t) => {
        const inv = 1 - t,
          ax = x - 2.5,
          ay = y + 5,
          bx = x + 0.5,
          by = y + (warm ? 8 : wry ? 5.8 : 5),
          cx = x + 3,
          cy = y + (wry ? 3.6 : 5);
        const dx = 2 * inv * (bx - ax) + 2 * t * (cx - bx),
          dy = 2 * inv * (by - ay) + 2 * t * (cy - by),
          len = Math.hypot(dx, dy);
        return {
          x: inv * inv * ax + 2 * inv * t * bx + t * t * cx,
          y: inv * inv * ay + 2 * inv * t * by + t * t * cy,
          nx: -dy / len,
          ny: dx / len,
        };
      };
      const trace = (side) => {
        ctx.beginPath();
        for (let j = 0; j <= 24; j++) {
          const t = j / 24,
            p = point(t),
            taper = Math.pow(Math.sin(Math.PI * t), 0.8),
            width =
              side < 0
                ? taper * (0.9 - 0.45 * Math.exp(-Math.pow((t - 0.5) / 0.12, 2)))
                : taper * 0.9;
          const xx = p.x + p.nx * width * side,
            yy = p.y + p.ny * width * side;
          j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
        }
        for (let j = 24; j >= 0; j--) {
          const p = point(j / 24);
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.fill();
      };
      ctx.fillStyle = tone;
      trace(-1);
      trace(1);
      ctx.strokeStyle = '#7c3c4d';
      ctx.lineWidth = 0.34;
      ctx.beginPath();
      for (let j = 0; j <= 24; j++) {
        const p = point(j / 24);
        j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    }

    function face(x, y, color = skin, bulk = 1, aged = false, mood = 'steady', lipColor = null) {
      oval(x, y, 8 * bulk, 9, color);
      fillOval(x - 2 * bulk, y - 3, 4 * bulk, 4, '#fff1d5', 0.17);
      const warm = ['warm', 'bright', 'amused', 'gentle'].includes(mood),
        sly = mood === 'sly',
        wry = mood === 'wry' || sly;
      for (const side of [-1, 1]) {
        line(
          [
            [x + side * 2.5 * bulk, y - (warm ? 3.4 : wry ? (side < 0 ? 4 : 2.5) : 2)],
            [x + side * 5 * bulk, y - (mood === 'stern' ? 4 : wry ? (side < 0 ? 5 : 3) : 3)],
          ],
          '#51483c',
          warm ? 0.8 : 1.2,
        );
        oval(
          x + side * 3.2 * bulk + (sly ? 0.6 : 0),
          y - 0.5,
          warm ? 1.1 : 0.85,
          sly ? 0.65 : mood === 'bright' ? 1.7 : 1.1,
          '#293a35',
        );
        if (warm) fillOval(x + side * 3.2 * bulk - 0.2, y - 1, 0.35, 0.45, '#f9f1d7');
        if (sly)
          line(
            [
              [x + side * 3.2 * bulk - 1.4, y - 1.3],
              [x + side * 3.2 * bulk + 1.5, y - 0.9],
            ],
            '#51483c',
            0.8,
          );
        if (aged)
          line(
            [
              [x + side * 5 * bulk, y + 2],
              [x + side * 6 * bulk, y + 3],
            ],
            '#987864',
            0.65,
          );
      }
      line(
        [
          [x, y],
          [x - 1, y + 3],
          [x + 1.5, y + 3],
        ],
        '#a67960',
        0.8,
      );
      if (lipColor) expressionLips(x, y, warm, wry, lipColor);
      else {
        ctx.strokeStyle = '#825a50';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x - 2.5, y + 5);
        ctx.quadraticCurveTo(x + 0.5, y + (warm ? 8 : wry ? 5.8 : 5), x + 3, y + (wry ? 3.6 : 5));
        ctx.stroke();
      }
      if (warm)
        for (const side of [-1, 1]) fillOval(x + side * 5, y + 3, 1.8, 1.1, '#d88f86', 0.23);
    }
    function coiffure(style, color = '#76553e') {
      // Distinct silhouettes belong to the identity, never to random animation state.
      if (style === 'bun') oval(10, -39, 6, 6, color);
      if (style === 'pony')
        shaped(color, () => {
          ctx.moveTo(8, -37);
          ctx.bezierCurveTo(23, -43, 23, -19, 14, -15);
          ctx.quadraticCurveTo(19, -29, 8, -31);
        });
      if (style === 'curls')
        for (const [x, y] of [
          [-9, -34],
          [-11, -28],
          [-9, -22],
          [9, -34],
          [11, -28],
          [9, -22],
        ])
          oval(x, y, 4, 4, color);
      if (style === 'bob')
        shaped(color, () => {
          ctx.moveTo(-9, -35);
          ctx.lineTo(-12, -22);
          ctx.lineTo(-6, -20);
          ctx.lineTo(-6, -32);
          ctx.lineTo(6, -32);
          ctx.lineTo(7, -20);
          ctx.lineTo(12, -23);
          ctx.lineTo(9, -36);
        });
      shaped(color, () => {
        ctx.moveTo(-8, -32);
        ctx.quadraticCurveTo(-12, -41, 0, -41);
        ctx.quadraticCurveTo(11, -41, 9, -31);
        ctx.lineTo(6, -35);
        ctx.lineTo(1, -33);
        ctx.lineTo(-2, -36);
        ctx.quadraticCurveTo(-6, -34, -8, -32);
      });
      line(
        [
          [-6, -36],
          [-2, -38],
          [4, -38],
        ],
        '#e7d6ad',
        0.65,
      );
      if (style === 'braid')
        for (let y = -29; y <= -13; y += 4) {
          oval(10, y, 3, 3, color);
          line(
            [
              [8, y - 1],
              [12, y + 1],
            ],
            '#b69c6a',
            0.65,
          );
        }
      if (style === 'braid' || style === 'pony')
        line(
          [
            [8, -32],
            [12, -32],
          ],
          '#b89462',
          1.5,
        );
    }
    function beard(style, color = '#c2a05c') {
      if (style === 'goatee') {
        shaped(color, () => {
          ctx.moveTo(-3, -23);
          ctx.lineTo(3, -23);
          ctx.lineTo(3, -19);
          ctx.lineTo(0, -16);
          ctx.lineTo(-3, -19);
        });
        line(
          [
            [-4, -25],
            [-1, -26],
            [0, -25],
            [1, -26],
            [4, -25],
          ],
          color,
          1.4,
        );
        line(
          [
            [0, -21],
            [0, -18],
          ],
          '#ead396',
          0.6,
        );
      } else {
        shaped(color, () => {
          ctx.moveTo(-7, -26);
          ctx.quadraticCurveTo(0, -21, 7, -26);
          ctx.lineTo(7, -20);
          ctx.lineTo(0, -14);
          ctx.lineTo(-7, -20);
        });
        line(
          [
            [-5, -25],
            [-2, -26],
            [0, -25],
            [2, -26],
            [5, -25],
          ],
          color,
          2,
        );
        line(
          [
            [0, -21],
            [0, -17],
          ],
          '#d9c49d',
          0.7,
        );
      }
    }
    function plateHelmet(paladin = false, crowned = false) {
      // Rigid crown, brow, visor and cheek plates have separate metal planes.
      shaped(paladin ? '#9cb1bb' : '#687b82', () => {
        ctx.moveTo(-10, -30);
        ctx.lineTo(-11, -38);
        ctx.quadraticCurveTo(-8, -46, 0, -46);
        ctx.quadraticCurveTo(9, -45, 11, -38);
        ctx.lineTo(10, -29);
        ctx.lineTo(6, -33);
        ctx.lineTo(-6, -33);
      });
      poly(
        [
          [-10, -35],
          [0, -38],
          [10, -35],
          [8, -25],
          [0, -21],
          [-8, -25],
        ],
        paladin ? '#b9cbd0' : '#8b9ca2',
      );
      poly(
        [
          [0, -38],
          [10, -35],
          [8, -25],
          [0, -21],
        ],
        '#7d929d',
      );
      line(
        [
          [-8, -33],
          [-2, -32],
          [2, -32],
          [8, -33],
        ],
        '#24353b',
        2,
      );
      line(
        [
          [0, -43],
          [0, -24],
        ],
        '#e6e8d7',
        1.1,
      );
      for (const side of [-1, 1]) {
        line(
          [
            [side * 5, -28],
            [side * 6, -26],
          ],
          '#354b55',
          0.8,
        );
        fillOval(side * 9, -35, 1, 1, '#e6ce8d');
      }
      if (paladin) {
        line(
          [
            [-5, -40],
            [0, -42],
            [5, -40],
          ],
          '#dbc486',
          1.5,
        );
        softPoly(
          [
            [-8, -23],
            [0, -20],
            [8, -23],
            [6, -19],
            [-6, -19],
          ],
          '#9eafb5',
          1,
        );
      } else if (!crowned) {
        oval(0, -45, 3.5, 1.5, '#bfab72');
        poly(
          [
            [-2, -46],
            [0, -55],
            [3, -46],
          ],
          '#c5c7b1',
        );
      }
    }
    // Owner-selected Moon setting for the Mage; Amber ring for Mira.
    // Staff axis and all existing arms/hands/grip calls stay unchanged.
    function acceptedStaff(woodland = false) {
      ctx.save();
      ctx.translate(-7, 0);
      const shaft = woodland ? '#806348' : '#596983';
      shaped(shaft, () => {
        ctx.moveTo(23.4, 14);
        ctx.lineTo(23, -34);
        ctx.lineTo(27, -34);
        ctx.lineTo(26.6, 14);
      });
      softRect(22, -36, 6, 4, woodland ? '#c9b57d' : '#c6b482', 0.6);
      softRect(23, 11, 4, 4, '#b6bdbe', 0.7);
      softRect(22.3, -8, 5.4, 14, woodland ? '#574b3a' : '#51465f', 1);
      for (const y of [-5, -1, 3])
        line(
          [
            [22.6, y],
            [27.4, y - 1],
          ],
          '#c9b57d',
          0.8,
        );
      if (woodland) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.ellipse(25, -45, 8, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#c9b57d';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        line(
          [
            [25, -54],
            [25, -50],
          ],
          '#c9b57d',
          1.5,
        );
        oval(25, -45, 3.7, 5.4, '#d0a163');
      } else {
        shaped('#c4d1d7', () => {
          ctx.moveTo(29, -55);
          ctx.bezierCurveTo(11, -55, 12, -33, 27, -33);
          ctx.lineTo(28, -37);
          ctx.bezierCurveTo(18, -38, 19, -48, 29, -51);
        });
        oval(28, -44, 4, 5.3, '#b18bd0');
        line(
          [
            [25, -37],
            [26, -39],
            [30, -39],
            [31, -37],
          ],
          '#c6b482',
          1.4,
        );
      }
      ctx.restore();
    }

    function marshalVeyra() {
      const option = 'B';
      const p = {
        plate: '#dbd9c9',
        light: '#f3edda',
        shade: '#929e9c',
        cloth: '#685974',
        trim: '#ccac69',
        iris: '#5f829d',
      };
      // Heavy fitted plate and practical coat tails, with the same spear/shield poses.
      humanoid(p.shade, steel, 1.45, false);
      // Static skirt: a single continuous cloth body, with short hanging tassets.
      for (const side of [-1, 1]) {
        oval(side * 10, 14.5, 5.5, 2.3, p.shade);
        line(
          [
            [side * 7, 14.5],
            [side * 12, 14.5],
          ],
          p.light,
          0.8,
        );
      }
      shaped(p.cloth, () => {
        ctx.moveTo(-11, -3);
        ctx.lineTo(11, -3);
        ctx.bezierCurveTo(12, 2, 17, 8, 19, 12);
        ctx.quadraticCurveTo(0, 19, -19, 12);
        ctx.bezierCurveTo(-17, 8, -12, 2, -11, -3);
      });
      for (const side of [-1, 1]) {
        line(
          [
            [side * 6, 4],
            [side * 8, 12],
          ],
          '#51465f',
          0.8,
        );
      }
      ctx.strokeStyle = p.trim;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-17, 12);
      ctx.quadraticCurveTo(0, 17, 17, 12);
      ctx.stroke();
      for (const side of [-1, 1]) {
        shaped(p.plate, () => {
          ctx.moveTo(side * 13, -1);
          ctx.quadraticCurveTo(side * 9, -2, side * 6, 0);
          ctx.lineTo(side * 5, 7);
          ctx.quadraticCurveTo(side * 9, 11, side * 15, 9);
          ctx.lineTo(side * 16, 5);
        });
        line(
          [
            [side * 13, 1],
            [side * 13, 6],
            [side * 9, 8],
          ],
          p.trim,
          0.9,
        );
        line(
          [
            [side * 7, 1],
            [side * 7, 5],
          ],
          p.light,
          0.9,
        );
      }
      shaped(p.plate, () => {
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.lineTo(5, 5);
        ctx.quadraticCurveTo(0, 10, -5, 5);
      });
      line(
        [
          [-3, 4],
          [0, 7],
          [3, 4],
        ],
        p.trim,
        0.9,
      );
      shaped(p.plate, () => {
        ctx.moveTo(-17, -23);
        ctx.quadraticCurveTo(-9, -29, 0, -24);
        ctx.quadraticCurveTo(9, -29, 17, -23);
        ctx.lineTo(15, -10);
        ctx.quadraticCurveTo(8, -3, 0, -4);
        ctx.quadraticCurveTo(-8, -3, -15, -10);
      });
      shaped(p.light, () => {
        ctx.moveTo(-11, -22);
        ctx.quadraticCurveTo(0, -26, 11, -22);
        ctx.lineTo(8, -17);
        ctx.quadraticCurveTo(0, -20, -8, -17);
      });
      line(
        [
          [0, -20],
          [0, -6],
        ],
        p.light,
        1.1,
      );
      line(
        [
          [-13, -10],
          [-7, -6],
          [0, -5],
          [7, -6],
          [13, -10],
        ],
        p.trim,
        1.3,
      );
      softRect(-10, -3, 20, 3.8, '#574a43', 0.8);
      softRect(-2, -3, 4, 4, p.trim, 0.5);
      for (const side of [-1, 1]) {
        shaped(p.plate, () => {
          ctx.moveTo(side * 13, -24);
          ctx.quadraticCurveTo(side * 23, -28, side * 29, -20);
          ctx.quadraticCurveTo(side * 31, -16, side * 25, -12);
          ctx.lineTo(side * 16, -16);
        });
        line(
          [
            [side * 15, -23],
            [side * 22, -23],
            [side * 27, -19],
          ],
          p.trim,
          1.3,
        );
        line(
          [
            [side * 17, -18],
            [side * 23, -16],
          ],
          p.light,
          0.9,
        );
        fillOval(side * 22, -21, 0.8, 0.8, p.light);
      }
      // The helmet masks the generic base head; no second face or mouth underneath.
      shaped(p.shade, () => {
        ctx.moveTo(-13, -47);
        ctx.quadraticCurveTo(-10, -55, 0, -55);
        ctx.quadraticCurveTo(10, -55, 13, -47);
        ctx.lineTo(12, -25);
        ctx.quadraticCurveTo(0, -18, -12, -25);
      });
      oval(0, -36, 8.5, 10.5, '#d5ad94');
      shaped('#dfcfb3', () => {
        ctx.moveTo(-8, -44);
        ctx.quadraticCurveTo(-4, -50, 5, -47);
        ctx.quadraticCurveTo(10, -46, 9, -39);
        ctx.lineTo(6, -41);
        ctx.quadraticCurveTo(2, -46, -3, -42);
        ctx.lineTo(-8, -41);
      });
      shaped('#c8b79b', () => {
        ctx.moveTo(7, -44);
        ctx.quadraticCurveTo(12, -42, 10, -33);
        ctx.lineTo(8, -31);
        ctx.lineTo(8, -38);
        ctx.lineTo(4, -41);
      });
      // Almond eyes: visible whites and irises, fine lids, and arched brows.
      for (const side of [-1, 1]) {
        const ex = side * 3.45,
          ey = -37;
        ctx.fillStyle = '#f3e7d8';
        ctx.beginPath();
        ctx.moveTo(ex - 2.05, ey);
        ctx.quadraticCurveTo(ex, ey - 2.15, ex + 2.05, ey);
        ctx.quadraticCurveTo(ex, ey + 1.7, ex - 2.05, ey);
        ctx.fill();
        fillOval(ex, ey, 0.95, 1.3, p.iris);
        fillOval(ex, ey + 0.1, 0.43, 1.0, '#2c343b');
        fillOval(ex - 0.25, ey - 0.5, 0.27, 0.35, '#fff6e4');
        ctx.strokeStyle = '#50433e';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(ex - 2.1, ey);
        ctx.quadraticCurveTo(ex, ey - 2.15, ex + 2.1, ey);
        ctx.stroke();
        line(
          [
            [ex - side * 2, -40],
            [ex - side * 0.2, -40.8],
            [ex + side * 1.8, -40.3],
          ],
          '#8a765d',
          0.75,
        );
      }
      line(
        [
          [0, -36],
          [-0.5, -33.3],
          [0.8, -33.3],
        ],
        '#ae7f68',
        0.6,
      );
      expressionLips(-0.25, -35, false, false, '#a94058');
      for (const side of [-1, 1]) {
        shaped(p.plate, () => {
          ctx.moveTo(side * 10, -45);
          ctx.lineTo(side * 13, -43);
          ctx.lineTo(side * 12, -27);
          ctx.lineTo(side * 8, -24);
          ctx.lineTo(side * 9, -29);
          ctx.lineTo(side * 10, -33);
        });
        line(
          [
            [side * 11, -42],
            [side * 11, -29],
            [side * 9, -27],
          ],
          p.trim,
          0.9,
        );
      }
      shaped(p.plate, () => {
        ctx.moveTo(-13, -48);
        ctx.quadraticCurveTo(0, -58, 13, -48);
        ctx.lineTo(11, -46);
        ctx.quadraticCurveTo(0, -52, -11, -46);
      });
      line(
        [
          [-11, -48],
          [0, -53],
          [11, -48],
        ],
        p.trim,
        1.2,
      );
      if (option === 'B') {
        shaped(p.trim, () => {
          ctx.moveTo(-3, -52);
          ctx.quadraticCurveTo(0, -58, 3, -52);
          ctx.lineTo(2, -50);
          ctx.lineTo(-2, -50);
        });
        oval(0, -52, 1, 1.7, '#856b96');
      }
      shield(-24, -1, p.shade);
      marshalSpear(23);
      shaped(p.trim, () => {
        ctx.moveTo(0, -21);
        ctx.quadraticCurveTo(5, -17, 4, -14);
        ctx.lineTo(0, -10);
        ctx.lineTo(-4, -14);
        ctx.quadraticCurveTo(-5, -17, 0, -21);
      });
      fillOval(0, -16, 1.5, 2, option === 'B' ? '#83749c' : '#719ca5');
      // Upper-arm plate, elbow cop, vambrace, cuff and articulated gauntlet.
      shaped(p.shade, () => {
        ctx.moveTo(16, -21);
        ctx.lineTo(23, -19);
        ctx.quadraticCurveTo(26, -14, 24, -8);
        ctx.lineTo(18, -8);
        ctx.quadraticCurveTo(17, -13, 16, -21);
      });
      shaped(p.plate, () => {
        ctx.moveTo(18, -19);
        ctx.lineTo(23, -17);
        ctx.lineTo(23, -10);
        ctx.lineTo(19, -10);
        ctx.quadraticCurveTo(18, -14, 18, -19);
      });
      line(
        [
          [20, -18],
          [21, -12],
        ],
        p.light,
        1,
      );
      oval(22, -8.5, 4.8, 3.5, p.plate);
      line(
        [
          [19, -9],
          [23, -10],
          [25, -8],
        ],
        p.trim,
        0.85,
      );
      shaped(p.plate, () => {
        ctx.moveTo(18.5, -7);
        ctx.lineTo(25, -7);
        ctx.lineTo(26, -1);
        ctx.quadraticCurveTo(23, 2, 19.5, -0.5);
        ctx.lineTo(18.5, -7);
      });
      line(
        [
          [20, -6],
          [21, -1],
        ],
        p.light,
        1.1,
      );
      line(
        [
          [19.5, -2],
          [25, -2],
        ],
        p.trim,
        0.9,
      );
      shaped(p.light, () => {
        ctx.moveTo(21, -2);
        ctx.quadraticCurveTo(23, -4, 25, -1.8);
        ctx.lineTo(25.7, 1.7);
        ctx.quadraticCurveTo(23, 3.6, 20.8, 1.5);
        ctx.lineTo(21, -2);
      });
      line(
        [
          [21.5, 0],
          [24.5, 0],
        ],
        p.shade,
        0.65,
      );
      line(
        [
          [21.5, 1.4],
          [24.4, 1.4],
        ],
        p.shade,
        0.6,
      );
    }

    function mageHead(crowned = false) {
      face(0, -29, skin, 0.94, false, 'bright', '#bd587d');
      // Owner-selected option C: silver twin front braids and approved violet bows.
      // The shared head keeps these visible below normal/crowned headgear.

      shaped('#c2d2df', () => {
        ctx.moveTo(-10, -36);
        ctx.lineTo(-12, -24);
        ctx.lineTo(-8, -20);
        ctx.lineTo(-6, -34);
        ctx.lineTo(7, -34);
        ctx.lineTo(8, -20);
        ctx.lineTo(12, -24);
        ctx.lineTo(10, -36);
        ctx.closePath();
      });
      for (const side of [-1, 1]) {
        for (let y = -24; y <= -10; y += 3.7) {
          oval(side * 10, y, 2.5, 2.7, '#b9cbd8');
          line(
            [
              [side * 10 - 1.8, y - 1.4],
              [side * 10 + 1.8, y + 1.2],
            ],
            '#f0f5f5',
            1,
          );
        }
        for (const direction of [-1, 1]) {
          shaped(direction < 0 ? '#8870ac' : '#ac8bca', () => {
            ctx.moveTo(side * 10, -6.3);
            ctx.bezierCurveTo(
              side * 10 + direction * 7,
              -13,
              side * 10 + direction * 7,
              -3,
              side * 10,
              -6.3,
            );
          });
          line(
            [
              [side * 10 + direction, -6.4],
              [side * 10 + direction * 4, -7.5],
            ],
            '#ddc2eb',
            0.55,
          );
          shaped('#a38ac3', () => {
            ctx.moveTo(side * 10 + direction * 0.8, -5.8);
            ctx.lineTo(side * 10 + direction * 3, -1.1);
            ctx.lineTo(side * 10 + direction * 1.4, -1.7);
            ctx.lineTo(side * 10 + direction * 0.6, -0.5);
            ctx.lineTo(side * 10 - direction * 0.3, -5.6);
          });
        }
        oval(side * 10, -6.3, 1.45, 1.6, '#79588f');
        oval(side * 10 - 0.3, -6.8, 0.55, 0.6, '#d9b9e8');
        shaped('#dce7ed', () => {
          ctx.moveTo(side * 10 - 2, -5);
          ctx.lineTo(side * 10 - 2.7, -0.5);
          ctx.lineTo(side * 10 + 2.7, -2);
          ctx.lineTo(side * 10 + 2, -5);
          ctx.closePath();
        });
      }

      shaped('#d7e2e9', () => {
        ctx.moveTo(-9, -36);
        ctx.quadraticCurveTo(-1, -40, 9, -36);
        ctx.lineTo(8, -29);
        ctx.lineTo(4, -32);
        ctx.quadraticCurveTo(0, -28, -4, -28);
        ctx.lineTo(-1, -33);
        ctx.quadraticCurveTo(-6, -30, -9, -29);
        ctx.closePath();
      });
      line(
        [
          [-7, -34],
          [-1, -36],
          [5, -35],
          [1, -32],
        ],
        '#f3f6f4',
        1.1,
      );

      shaped('#526d9b', () => {
        ctx.moveTo(-11, -36);
        ctx.quadraticCurveTo(-5, -47, -2, -56);
        ctx.quadraticCurveTo(4, -58, 9, -52);
        ctx.lineTo(5, -51);
        ctx.lineTo(12, -36);
      });
      shaped('#7893b4', () => {
        ctx.moveTo(-17, -35);
        ctx.quadraticCurveTo(-8, -40, 0, -38);
        ctx.quadraticCurveTo(9, -40, 17, -35);
        ctx.quadraticCurveTo(0, -30, -17, -35);
      });
      line(
        [
          [-10, -37],
          [0, -39],
          [11, -37],
        ],
        '#c9c193',
        1.2,
      );
      if (crowned) {
        // The crown encircles the cone above the brim; the scarf masks the mouth.
        craftAt(0, -43, 0.65, () => royalCrown(0));
        softPoly(
          [
            [-9, -27],
            [0, -25],
            [9, -28],
            [9, -20],
            [1, -17],
            [-9, -21],
          ],
          '#79608c',
          1.2,
        );
        line(
          [
            [-7, -24],
            [0, -22],
            [7, -24],
          ],
          '#b196bd',
          1,
        );
        shaped('#66527b', () => {
          ctx.moveTo(7, -22);
          ctx.quadraticCurveTo(20, -21, 20, -11);
          ctx.lineTo(11, -15);
          ctx.lineTo(8, -18);
        });
      }
    }
    function smithHammer(x = 22) {
      line(
        [
          [x, -27],
          [x - 6, 14],
        ],
        '#947450',
        3.8,
      );
      // Socket, heavy rectangular poll and a short tapered peen.
      poly(
        [
          [x - 10, -34],
          [x + 4, -34],
          [x + 7, -30],
          [x + 7, -23],
          [x - 10, -23],
        ],
        '#9ba9ac',
      );
      poly(
        [
          [x + 7, -32],
          [x + 14, -29],
          [x + 7, -25],
        ],
        '#71868c',
      );
      poly(
        [
          [x - 10, -34],
          [x + 4, -34],
          [x + 2, -30],
          [x - 10, -30],
        ],
        '#d3d9ca',
      );
      softRect(x - 2, -31, 4, 6, '#64767c', 0.6);
    }
    function runicStaff(x = 18) {
      line(
        [
          [x, -37],
          [x, 15],
        ],
        '#79604e',
        3,
      );
      line(
        [
          [x + 1, -32],
          [x + 1, 12],
        ],
        '#b79b6c',
        0.7,
      );
      // A narrow carved crook surrounds a floating crystal rather than a flat sign.
      shaped('#a58b67', () => {
        ctx.moveTo(x - 2, -31);
        ctx.bezierCurveTo(x - 13, -41, x - 5, -50, x + 3, -48);
        ctx.quadraticCurveTo(x + 13, -46, x + 8, -38);
        ctx.lineTo(x + 5, -40);
        ctx.quadraticCurveTo(x + 8, -45, x + 2, -45);
        ctx.quadraticCurveTo(x - 6, -44, x - 2, -36);
      });
      poly(
        [
          [x + 1, -43],
          [x + 4, -39],
          [x + 1, -34],
          [x - 2, -39],
        ],
        '#baa5d4',
      );
      line(
        [
          [x - 3, -31],
          [x + 3, -31],
        ],
        '#d9c28e',
        2,
      );
    }
    function staffAnchor(x = 21) {
      line(
        [
          [x, -31],
          [x, 11],
        ],
        '#819f9c',
        3,
      );
      oval(x, -33, 4, 4, '#9ebbb1');
      fillOval(x, -33, 1.6, 1.6, '#395b60');
      line(
        [
          [x - 7, -24],
          [x + 7, -24],
        ],
        '#c2d1b8',
        2.5,
      );
      line(
        [
          [x - 10, 0],
          [x - 8, 8],
          [x, 13],
          [x + 8, 8],
          [x + 10, 0],
        ],
        '#a3bfb5',
        3.5,
      );
      poly(
        [
          [x - 12, 0],
          [x - 5, 3],
          [x - 10, 6],
        ],
        '#ccd5be',
      );
      poly(
        [
          [x + 12, 0],
          [x + 5, 3],
          [x + 10, 6],
        ],
        '#ccd5be',
      );
    }
    function grip(x, y, color = skin, angle = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      oval(0, 0, 3.1, 3.7, color);
      line(
        [
          [-1.7, -0.5],
          [1.4, 0.1],
        ],
        '#7b6550',
        0.7,
      );
      line(
        [
          [-1.8, 1.1],
          [1.2, 1.6],
        ],
        '#7b6550',
        0.65,
      );
      ctx.restore();
    }
    function spectralRoyalCrown() {
      // The original three-point royal silhouette becomes one fitted glasslike crown.
      // Broad valleys, a taller center and curved band keep the hierarchy readable.
      ctx.save();
      const alpha = ctx.globalAlpha;
      ctx.beginPath();
      ctx.moveTo(-19, -44);
      ctx.lineTo(-21, -59);
      ctx.quadraticCurveTo(-21, -62, -18, -60);
      ctx.lineTo(-11, -52);
      ctx.lineTo(-7, -54);
      ctx.lineTo(0, -67);
      ctx.lineTo(7, -54);
      ctx.lineTo(11, -52);
      ctx.lineTo(18, -60);
      ctx.quadraticCurveTo(21, -62, 21, -59);
      ctx.lineTo(19, -44);
      ctx.quadraticCurveTo(0, -39, -19, -44);
      ctx.closePath();
      const crystal = ctx.createLinearGradient(0, -67, 0, -40);
      crystal.addColorStop(0, '#edc870');
      crystal.addColorStop(0.5, '#d3b889');
      crystal.addColorStop(1, '#a38abb');
      ctx.globalAlpha = alpha * 0.62;
      ctx.fillStyle = crystal;
      ctx.fill();
      ctx.globalAlpha = alpha * 0.18;
      ctx.strokeStyle = '#ffe2a1';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = '#8f785e';
      ctx.lineWidth = 0.95;
      ctx.stroke();
      // Translucent facet planes carry volume without adding more spikes.
      ctx.globalAlpha = alpha * 0.24;
      fillPoly(
        [
          [-18, -59],
          [-14, -47],
          [-9, -45],
          [-11, -52],
        ],
        '#fff0bc',
        alpha * 0.24,
      );
      fillPoly(
        [
          [0, -65],
          [0, -46],
          [7, -46],
          [7, -54],
        ],
        '#f9dfaa',
        alpha * 0.24,
      );
      fillPoly(
        [
          [18, -59],
          [13, -46],
          [18, -45],
        ],
        '#e9d7f2',
        alpha * 0.24,
      );
      ctx.globalAlpha = alpha * 0.78;
      line(
        [
          [-18, -46],
          [-9, -44],
          [0, -43],
          [9, -44],
          [18, -46],
        ],
        '#e8c582',
        1.35,
      );
      line(
        [
          [-17, -48],
          [-10, -46],
        ],
        '#fff0bf',
        0.7,
      );
      line(
        [
          [10, -46],
          [17, -48],
        ],
        '#fff0bf',
        0.7,
      );
      poly(
        [
          [0, -55],
          [3.5, -50],
          [0, -45],
          [-3.5, -50],
        ],
        '#ad89c1',
      );
      line(
        [
          [0, -53],
          [-1.3, -50],
          [0, -48],
        ],
        '#f1d7ec',
        0.8,
      );
      for (const x of [-12, 12]) fillOval(x, -47, 0.8, 0.8, '#f4dda4', alpha * 0.55);
      ctx.restore();
    }
    function royalCrown(y = -39) {
      shaped(gold, () => {
        ctx.moveTo(-10, y);
        ctx.lineTo(-13, y - 10);
        ctx.lineTo(-5, y - 6);
        ctx.lineTo(0, y - 14);
        ctx.lineTo(5, y - 6);
        ctx.lineTo(13, y - 10);
        ctx.lineTo(10, y);
        ctx.quadraticCurveTo(0, y + 3, -10, y);
      });
      line(
        [
          [-10, y],
          [0, y + 1],
          [10, y],
        ],
        '#8f713d',
        2,
      );
      poly(
        [
          [0, y - 9],
          [3, y - 5],
          [0, y - 1],
          [-3, y - 5],
        ],
        '#bc93c3',
      );
      fillOval(-0.7, y - 5.5, 0.9, 1.2, '#f9e2ed');
    }
    function backQuiver(x = -18, y = -25, scale = 1) {
      craftAt(x, y, scale, () => {
        ctx.rotate(0.12);
        shaped('#71503a', () => {
          ctx.moveTo(-4.5, 0);
          ctx.lineTo(-4, 23);
          ctx.quadraticCurveTo(0, 28, 4, 23);
          ctx.lineTo(4.5, 0);
        });
        oval(0, 0, 4.5, 2, '#382f29');
        for (const [x, top] of [
          [-2.5, -12],
          [0, -16],
          [2.5, -10],
        ]) {
          line(
            [
              [x, 1],
              [x, top],
            ],
            '#c6ad7d',
            1,
          );
          // Paired feather vanes and a blunt nock, never exposed arrowheads.
          for (const side of [-1, 1])
            shaped(
              '#d2d7bc',
              () => {
                ctx.moveTo(x, top + 1);
                ctx.lineTo(x + side * 2.2, top - 1);
                ctx.lineTo(x + side * 2, top + 3);
                ctx.lineTo(x, top + 5);
              },
              0.45,
            );
        }
        line(
          [
            [-4.5, 1],
            [0, 2.5],
            [4.5, 1],
          ],
          '#bc9565',
          1.6,
        );
        line(
          [
            [-2, 5],
            [-2, 22],
          ],
          '#a57b53',
          0.7,
        );
        line(
          [
            [-4, 20],
            [4, 20],
          ],
          '#453a2e',
          1.4,
        );
        for (const y of [7, 12, 17]) fillOval(2.5, y, 0.45, 0.6, '#c0a17b');
      });
    }
    function tricornHat(y = -39, scale = 1) {
      craftAt(0, y, scale, () => {
        // A fitted felt cap and three folded brim corners, without royal metalwork.
        oval(0, -3, 10, 7, '#443b50');
        shaped('#51455d', () => {
          ctx.moveTo(-16, 1);
          ctx.quadraticCurveTo(-19, -3, -18, -10);
          ctx.quadraticCurveTo(-11, -7, -7, -5);
          ctx.quadraticCurveTo(-2, -11, 0, -14);
          ctx.quadraticCurveTo(3, -11, 7, -5);
          ctx.quadraticCurveTo(13, -7, 18, -10);
          ctx.quadraticCurveTo(19, -2, 15, 1);
          ctx.quadraticCurveTo(0, 6, -16, 1);
        });
        line(
          [
            [-16, -7],
            [-11, 0],
            [0, 3],
            [11, 0],
            [16, -7],
          ],
          '#9e929f',
          1,
        );
        line(
          [
            [0, -12],
            [-4, -4],
            [4, -4],
            [0, -12],
          ],
          '#74677e',
          0.8,
        );
        oval(-9, -1, 1.8, 2, '#a1a48f');
      });
    }
    function marshalSpear(x = 29, scale = 1) {
      craftAt(x, 0, scale, () => {
        line(
          [
            [0, -42],
            [0, 22],
          ],
          '#947a50',
          3,
        );
        line(
          [
            [1, -39],
            [1, 19],
          ],
          '#c1aa79',
          0.7,
        );
        poly(
          [
            [-2, -40],
            [-5, -44],
            [-3, -50],
            [0, -61],
            [3, -50],
            [5, -44],
            [2, -40],
          ],
          '#a7babe',
        );
        poly(
          [
            [0, -61],
            [0, -41],
            [4, -44],
            [2, -50],
          ],
          '#d6dfd1',
        );
        line(
          [
            [0, -57],
            [0, -42],
          ],
          '#617c83',
          0.9,
        );
        softRect(-2, -41, 4, 5, '#7f969c', 0.5);
        for (const y of [-37, -35, -33])
          line(
            [
              [-2, y],
              [2, y],
            ],
            '#c5ad76',
            0.8,
          );
      });
    }
    // Soft hand sling: the twin cords curve up to ONE loaded leather cup.
    // Small waist shot pouch stays subsidiary to the character silhouette.
    function goblinSlingerEquipment(hide) {
      line(
        [
          [-10, -13],
          [-17, -8],
        ],
        '#a58c66',
        1.25,
      );
      softPoly(
        [
          [-20, -7],
          [-14, -8],
          [-13, 0],
          [-15, 2],
          [-20, 1],
        ],
        '#65503c',
        1.3,
      );
      softPoly(
        [
          [-20, -7],
          [-14, -8],
          [-14, -5],
          [-20, -4],
        ],
        '#99815b',
        0.7,
      );
      // One muted spare stone partly hidden beneath the leather flap.
      oval(-18, -5.7, 1.2, 0.9, '#888c82');
      // Curved leather cords: no three-stick/Y-frame or bow silhouette.
      ctx.strokeStyle = '#c0a175';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(15, -4);
      ctx.quadraticCurveTo(17, -15, 22, -21);
      ctx.moveTo(15, -4);
      ctx.quadraticCurveTo(30, -10, 31, -20);
      ctx.stroke();
      softPoly(
        [
          [21, -21],
          [24, -23],
          [28, -23],
          [32, -21],
          [30, -17],
          [24, -18],
        ],
        '#74543c',
        1.1,
      );
      oval(26.6, -20.7, 2.6, 2, '#8e9487');
      grip(15, -4, hide);
    }
    function goblinBody(crown = false, ranged = !!e.ranged, friendly = false, civilian = false) {
      const hide = '#9caa78',
        cloth = crown ? '#55485f' : friendly ? '#66875c' : '#867356';
      // The friendly Archer alone carries arrows. Hostile Slingers keep stones.
      if (ranged && friendly) backQuiver(-16, -24, 0.85);
      humanoid(cloth, hide, 0.85, false);
      grip(-13, -1, hide);
      for (const side of [-1, 1]) {
        shaped(hide, () => {
          ctx.moveTo(side * 5, -33);
          ctx.quadraticCurveTo(side * 12, -35, side * 20, -39);
          ctx.quadraticCurveTo(side * 18, -28, side * 8, -27);
        });
        line(
          [
            [side * 10, -31],
            [side * 16, -35],
          ],
          '#717c58',
          1.3,
        );
      }
      // Slingers use a half-lidded side glance, uneven brows and one-corner
      // smirk instead of the round-eyed, blushing smile of cheerful NPCs.
      face(
        0,
        -29,
        hide,
        0.85,
        false,
        ranged && !friendly ? 'sly' : friendly ? 'wry' : crown ? 'stern' : 'amused',
      );
      shaped('#b8bd87', () => {
        ctx.moveTo(-1, -29);
        ctx.lineTo(-1.5, -27);
        ctx.quadraticCurveTo(0, -26, 2, -27);
        ctx.lineTo(1, -29);
      });
      if (friendly) {
        shaped('#496b48', () => {
          ctx.moveTo(-10, -35);
          ctx.quadraticCurveTo(-7, -44, 3, -43);
          ctx.lineTo(15, -39);
          ctx.lineTo(7, -36);
          ctx.lineTo(-10, -35);
        });
        line(
          [
            [-12, -35],
            [0, -37],
            [11, -35],
          ],
          '#b7ae78',
          2,
        );
        line(
          [
            [6, -39],
            [10, -48],
          ],
          '#d8c6a0',
          1.3,
        );
        line(
          [
            [10, -48],
            [13, -45],
          ],
          '#c2a47f',
          2,
        );
      }
      softRect(-8, -16, 16, 13, crown ? '#87929a' : '#67533e', 2.5);
      line(
        [
          [-7, -15],
          [6, -3],
        ],
        crown ? '#c1af7d' : '#ac9365',
        2.3,
      );
      if (ranged && friendly) {
        bow(16, -6);
        grip(15, -4, hide);
      } else if (ranged) {
        goblinSlingerEquipment(hide);
      } else if (!civilian) {
        sword(15, -8);
        grip(17, 0, hide);
      }
      if (crown) {
        shaped('#79858d', () => {
          ctx.moveTo(-8, -34);
          ctx.quadraticCurveTo(-9, -45, 0, -46);
          ctx.quadraticCurveTo(10, -44, 9, -34);
          ctx.quadraticCurveTo(0, -37, -8, -34);
        });
        line(
          [
            [-8, -34],
            [0, -36],
            [9, -34],
          ],
          '#c7c4ae',
          1.1,
        );
      }
    }
    // Faces follow the map axes. Height is measured in the same projected
    // units as a standing guard, independent of the stock prop multiplier.
    function bastion(stone, gate) {
      const w = gate ? 23 : stone ? 37 : 33,
        h = gate ? 94 : stone ? 112 : 103;
      fillOval(0, 4, w + 6, w * 0.43, '#201c23', 0.36);
      for (const s of [-1, 1]) {
        const lit = s < 0,
          wood = lit ? '#986442' : '#68432f',
          rock = lit ? '#817d88' : '#565567';
        const at = (t, z, r = w) => [s * r * t, (1 - t) * r * 0.355 - z];
        function band(b, t, r, c) {
          poly([at(0, b, r), at(1, b, r), at(1, t, r), at(0, t, r)], c);
        }
        band(0, h, w, stone ? rock : wood);
        for (let z = 10, i = 0; z < h - 24; z += stone ? 11 : 9, i++) {
          line([at(0, z), at(1, z)], stone ? '#393747' : '#4d3227', 1);
          if (stone) for (let f of i % 2 ? [0.5] : [0.23, 0.77]) line([at(f, z), at(f, z + 11)], '#413e50', 1);
        }
        band(0, 12, w + 3, lit ? '#726c67' : '#49474b');
        if (!stone) {
          for (let t of [0, 1]) timber(at(t, 10), at(t, h - 19), 4, '#61422d');
          timber(at(0.08, 15), at(0.92, h - 34), 4, '#774c30');
        } else {
          for (const z of [32, 61]) {
            line([at(0.5, z), at(0.5, z + 13)], '#232430', 4);
            line([at(0.5, z + 8), at(0.65, z + 8)], '#232430', 2);
          }
        }
        const r = w + 5;
        for (let t of [0.17, 0.81])
          poly([at(t, h - 38), at(t, h - 27, r), at(t, h - 27)], stone ? '#575261' : '#52321e');
        band(h - 28, h - 21, r, stone ? (lit ? '#aca3a2' : '#827987') : wood);
        band(h - 21, h, r, '#24232a');
        for (let t of [0, 0.5, 1])
          line([at(t, h - 21, r), at(t, h, r)], stone ? (lit ? '#aaa4ae' : '#777384') : wood, stone ? 6 : 4);
        band(h - 4, h + 1, r, stone ? rock : wood);
        const roof = w + 11,
          tip = [0, -h - (stone ? 41 : 32)],
          a = at(0, h, roof),
          b = at(1, h, roof);
        poly([a, b, tip], stone ? (lit ? '#774757' : '#4f3447') : lit ? '#b0603c' : '#7e422f');
        for (let t of [0.32, 0.57, 0.8]) {
          const row = (p) => p.map((v, i) => tip[i] + (v - tip[i]) * t);
          line([row(a), row(b)], stone ? '#402939' : '#693829', 1.6);
        }
        line([a, b], stone ? '#bb9c73' : '#64341e', 3);
        line([tip, b], '#cf9962', 1.6);
      }
      if (gate) {
        const top = -h - (stone ? 41 : 32);
        art_insignia.flag(ctx,0,top,1);
      }
    }
    // Project the two world axes independently. Each post owns half of each
    // adjoining bay, so neither the renderer order nor zoom can open a seam.
    function raiderPalisade() {
      const index = Number(e.id.split('-').at(-1));
      const north = index <= 4 || index === 22 || index === 23,
        south = (index >= 5 && index <= 11) || index >= 24;
      const front = south || (index >= 17 && index <= 21),
        height = front ? 54 : 65;
      ctx.save();
      ctx.scale(1 / scale, 1 / scale);
      function bay(axis, dir, h) {
        const at = (d, z) => [axis * dir * d * 0.76, dir * d * 0.27 - z];
        const face = (l, r, b, t, c) => poly([at(l, b), at(r, b), at(r, t), at(l, t)], c);
        line([at(0, -3), at(25, -3)], '#251c1955', 4);
        face(-0.35, 25.55, -3, h - 3, axis > 0 ? '#62442e' : '#463328');
        for (let k = 0; k < 2; k++) {
          let a = k * 12.7,
            b = a + 12.7;
          const top = h + (k === 1 ? 1 : 0);
          poly(
            [at(a, 0), at(a, top - 9), at(a + 6, top + 1), at(b, top - 9), at(b, 0)],
            axis > 0 ? ['#a47247', '#986744', '#ad7951'][k] : ['#755238', '#805838', '#896144'][k],
          );
          line([at(a + 2, top - 9), at(a + 2, 3)], '#d5a674', 0.75);
        }
        for (let z of [6, h - 19]) {
          face(0, 25.5, z, z + 6, axis > 0 ? '#795031' : '#5e422d');
          line([at(0, z + 6), at(25, z + 6)], '#c89d65', 0.8);
          fillOval(...at(8, z + 1.5), 0.9, 0.9, ink);
        }
      }
      if (e.fortCorner || index === 2 || index === 3) bastion(false, !e.fortCorner);
      else for (let dir of [-1, 1]) bay(north || south ? 1 : -1, dir, height);
      ctx.restore();
    }
    function roostWall() {
      const { x, y, roostEdges } = e,
        corner = roostEdges.some((d) => Math.abs(d) === 1) && roostEdges.some((d) => Math.abs(d) === 2);
      ctx.save();
      ctx.scale(1 / scale, 1 / scale);
      function course(axis, dir, near) {
        const at = (d, z) => [axis * dir * d * 0.76, dir * d * 0.27 - z],
          h = near ? 58 : 70;
        line([at(0, -3), at(25, -3)], '#201c2755', 5);
        for (let j = 0; j < (near ? 6 : 7); j++) {
          const b = j * 10 - 2;
          const split = j % 2 ? 16 : 7;
          for (let [l, r] of [
            [-0.35, split],
            [split, 25.45],
          ]) {
            poly(
              [at(l, b), at(r, b), at(r, b + 10), at(l, b + 10)],
              axis > 0 ? ['#827e8b', '#787887', '#848392'][j % 3] : ['#545563', '#63616f', '#615d70'][j % 3],
            );
          }
        }
        poly([at(0, h - 5), at(25.4, h - 5), at(25.4, h), at(0, h)], axis > 0 ? '#a39c9c' : '#817b87');

        const back=(d,z)=>{let [u,v]=at(d,z);return [u+axis*11,v-3.9]};
        poly([at(0,h),at(25.4,h),back(25.4,h),back(0,h)],'#ada8a7')
        const end=dir===1?12:0
        poly([at(end,h),back(end,h),back(end,h+13),at(end,h+13)],'#464450')
        poly([at(0,h+13),at(12,h+13),back(12,h+13),back(0,h+13)],'#c7baa6')
        poly([at(0, h), at(12, h), at(12, h + 13), at(0, h + 13)], axis > 0 ? '#9995a0' : '#757683');
        line([at(0, h + 13), at(12, h + 13)], '#c1b8aa', 1.5);
      }
      const gate = y === 1350 && (x === 2100 || x === 2250);
      if ((corner && x !== 2450) || gate) bastion(true, gate);
      else
        for (const edge of roostEdges)
          course(Math.abs(edge) === 1 ? 1 : -1, Math.sign(edge), Math.abs(edge) === 1 ? y > 1350 : x > 2000);
      ctx.restore();
    }
    function crownBowman() {
      backQuiver(-15, -22, 0.87);
      for (let x of [-7, 6]) {
        softRect(x - 4, -5, 8, 16, '#39343f', 2);
        softRect(x - 4, 5, 9, 9, '#654837', 2);
        softRect(x - 5, 11, 12, 5, '#433336', 2);
        line(
          [
            [x - 3, 6],
            [x + 3, 6],
          ],
          '#a78258',
          1.6,
        );
      }
      softPoly(
        [
          [-10, -22],
          [8, -22],
          [13, 4],
          [-13, 4],
        ],
        '#593d59',
        2,
      );
      line(
        [
          [-11, 2],
          [11, 2],
        ],
        '#c19658',
        1.4,
      );
      softPoly(
        [
          [-11, -20],
          [0, -24],
          [11, -20],
          [8, -5],
          [0, -3],
          [-9, -6],
        ],
        '#70869a',
        2,
      );
      fillPoly(
        [
          [-9, -19],
          [0, -22],
          [0, -6],
          [-7, -8],
        ],
        '#9badb0',
      );
      line(
        [
          [-10, -4],
          [9, -4],
        ],
        '#44312b',
        3.5,
      );
      softRect(-3, -6, 6, 4, '#d2a257', 0.5);
      softPoly(
        [
          [-10, -28],
          [-10, -36],
          [-4, -43],
          [4, -44],
          [11, -37],
          [10, -24],
          [3, -20],
          [-6, -22],
        ],
        '#5d7083',
        3,
      );
      fillPoly(
        [
          [-8, -36],
          [-2, -42],
          [3, -42],
          [1, -35],
        ],
        '#adbbbd',
      );
      line(
        [
          [-11, -34],
          [0, -35],
          [11, -33],
        ],
        '#ceb280',
        2,
      );
      poly(
        [
          [-7, -32],
          [10, -32],
          [9, -28],
          [-5, -28],
        ],
        '#21222b',
      );
      for (let x of [-2, 6]) fillOval(x, -30, 1, 0.65, '#edc384');
      poly(
        [
          [-5, -27],
          [2, -29],
          [10, -27],
          [7, -22],
          [2, -20],
          [-4, -22],
        ],
        '#899ba2',
      );
      for (let x of [-1, 2, 5])
        line(
          [
            [x, -26],
            [x, -23],
          ],
          '#374254',
          1,
        );
      line(
        [
          [-9, -21],
          [0, -18],
          [9, -21],
        ],
        '#833d50',
        3,
      );
      const arm = (pts) => {
        line(pts, ink, 7);
        line(pts, '#647789', 5);
        oval(...pts.at(-1), 3, 3, '#79543a');
      };
      arm([
        [8, -18],
        [14, -14],
        [23, -15],
      ]);
      arm([
        [-9, -17],
        [-15, -10],
        [1, -15],
      ]);
      softPoly(
        [
          [-17, -17],
          [-13, -22],
          [-7, -21],
          [-5, -16],
          [-13, -13],
        ],
        '#92a3ad',
        2,
      );
      line(
        [
          [-15, -15],
          [-7, -18],
        ],
        '#ceaf71',
        1.5,
      );
      line(
        [
          [16, -38],
          [1, -15],
          [17, 8],
        ],
        '#e6d6aa',
        0.85,
      );
      for (let [c, w] of [
        [ink, 3.8],
        ['#bc9054', 2],
      ]) {
        ctx.beginPath();
        ctx.moveTo(16, -38);
        ctx.bezierCurveTo(13, -32, 27, -31, 24, -15);
        ctx.bezierCurveTo(28, -3, 15, 1, 17, 8);
        ctx.lineWidth = w;
        ctx.strokeStyle = c;
        ctx.stroke();
      }
      line(
        [
          [-2, -15],
          [33, -15],
        ],
        '#dcb875',
        1.5,
      );
      poly(
        [
          [31, -18],
          [38, -15],
          [31, -12],
        ],
        '#a9c1c4',
      );
    }
    function crownSoldier() {
      const ancestry = e.crownAncestry || e.species;
      if (ancestry === 'crownguard' && e.ranged) return crownBowman();
      if (ancestry === 'orc') {
        orcBody();
        return;
      }
      if (ancestry === 'ogre') {
        ogreBody(!!e.ranged);
        for (const side of [-1, 1])
          softPoly(
            [
              [side * 14, -25],
              [side * 24, -28],
              [side * 29, -20],
              [side * 24, -14],
              [side * 15, -17],
            ],
            '#8e9ba1',
            3,
          );
        softPoly(
          [
            [-13, -21],
            [0, -24],
            [14, -20],
            [12, -4],
            [0, 0],
            [-13, -5],
          ],
          '#82909a',
          3,
        );
        line(
          [
            [-10, -18],
            [0, -20],
            [10, -17],
          ],
          '#c1c6b8',
          1.2,
        );
        shaped('#77858c', () => {
          ctx.moveTo(-14, -36);
          ctx.quadraticCurveTo(-17, -48, 0, -49);
          ctx.quadraticCurveTo(17, -47, 14, -36);
          ctx.quadraticCurveTo(0, -40, -14, -36);
        });
        line(
          [
            [-13, -36],
            [0, -39],
            [13, -36],
          ],
          '#c4c7b5',
          1.4,
        );
      } else if (ancestry === 'goblin') goblinBody(true);
      else {
        if (e.ranged) backQuiver();
        humanoid('#55485f', skin, 1.05, false);
        grip(-15, -1);
        softPoly(
          [
            [-10, -20],
            [0, -23],
            [10, -20],
            [9, -3],
            [0, 0],
            [-9, -3],
          ],
          '#8d9ca5',
          3,
        );
        for (const side of [-1, 1])
          softPoly(
            [
              [side * 8, -19],
              [side * 15, -22],
              [side * 20, -16],
              [side * 16, -10],
              [side * 10, -12],
            ],
            '#a7b0b1',
            2.5,
          );
        if (ancestry === 'archer') {
          shaped('#627b67', () => {
            ctx.moveTo(-10, -29);
            ctx.lineTo(-11, -38);
            ctx.quadraticCurveTo(0, -44, 11, -38);
            ctx.lineTo(10, -29);
            ctx.lineTo(7, -34);
            ctx.quadraticCurveTo(0, -38, -7, -34);
          });
        }
        if (ancestry === 'archer') {
          face(0, -29, '#cbaa8c', 1, false, 'wry');
          coiffure('short', '#9e784c');
        } else plateHelmet(false, true);
        if (e.ranged) {
          bow(18, -7);
          grip(17, -5);
        } else {
          sword(18, -8);
          grip(20, 1, '#9da9b0');
        }
      }
      const width = ancestry === 'ogre' ? 1.4 : ancestry === 'goblin' ? 0.8 : 1;
      ctx.save();
      ctx.scale(width, 1);
      poly(
        [
          [0, -19],
          [4, -14],
          [0, -9],
          [-4, -14],
        ],
        '#74434e',
      );
      oval(0, -14, 1.2, 1.2, gold);
      line(
        [
          [-8, -3],
          [8, -3],
        ],
        '#c5b582',
        1.3,
      );
      if (!e.ranged) shield(ancestry === 'ogre' ? -23 : -18, 0, '#744952');
      ctx.restore();
    }
    function appointedResident() {
      // Repaint the same immutable visual recipe; this does not construct a Campaign unit.
      const [group, key] = (e.masterId || '').split(':');
      if (group === 'specialist')
        specialist({
          ...e,
          family: key,
          kind: ['crypt', 'mine', 'cindermaw'].includes(key)
            ? 'smith'
            : key === 'archive'
              ? 'alchemist'
              : 'teacher',
        });
      else {
        const captain = {
          'vale-mason': {species: 'skeleton', captainProfile: 'vale-mason', captainVisualIdol: 'crypt'},
          'supply-vale': { species: 'goblin', captainVisualIdol: 'thorn' },
          'supply-march': { species: 'mireling', captainVisualIdol: 'mire' },
          'supply-highlands': { family: 'ridge', type: 'boss', captainProfile: 'supply-highlands' },
          'supply-crown': {
            species: 'ashbeast',
            captainVisualIdol: 'darklord',
            captainProfile: 'supply-crown',
          },
          'frontier-overseer': {
            species: 'orc',
            captainVisualIdol: 'warlord',
            captainProfile: 'frontier-overseer',
          },
        };
        const visual =
          group === 'field'
            ? { type: 'boss', family: key }
            : group === 'captain'
              ? captain[key]
              : null;
        if (visual)
          draw(
            ctx,
            {
              ...e,
              kind: undefined,
              renderKind: 'enemy',
              type: 'mob',
              form: 'normal',
              captain: group === 'captain',
              ...visual,
              visualScale: 1,
            },
            { x: 0, y: 0 },
            region,
            true,
          );
        else humanoid('#787467', '#b9b09d');
      }
      // One small official clasp leaves animal, skeletal and humanoid identities intact.
      oval(0, 0, 3, 2.7, '#bfa169');
      poly(
        [
          [0, -2],
          [1.4, 0],
          [0, 2],
          [-1.4, 0],
        ],
        '#b595b7',
      );
    }
    function drawLifebinder() {
      const I='#211e29', B='#f2e3bb', S='#b59b78', G='#d7a14c', P='#584267', D='#362b47', L='#92759d';
      ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
      function art(trace, fill, width = 1, edge = I) {
        ctx.beginPath(); trace();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (width) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(); }
      }
      function dot(x, y, r, c){ctx.beginPath();ctx.arc(x, y, r, 0, Math.PI*2);ctx.fillStyle=c;ctx.fill()}
      function gem(x, y, r){
        ctx.save();ctx.translate(x, y);ctx.scale(r, r);
        art(() => {
          ctx.moveTo(-1, -.3);
          ctx.lineTo(-.45, -1);
          ctx.lineTo(.5, -.94);
          ctx.lineTo(1, -.25);
          ctx.lineTo(.68, .76);
          ctx.lineTo(-.1, 1);
          ctx.lineTo(-.88, .55);
          ctx.closePath();
        }, '#5b327e', .22);
        art(() => {
          ctx.moveTo(-1, -.3);
          ctx.lineTo(-.45, -1);
          ctx.lineTo(.5, -.94);
          ctx.lineTo(1, -.25);
          ctx.lineTo(0, .52);
          ctx.closePath();
        }, '#a96bd0', 0);
        art(() => {
          ctx.moveTo(-.45, -1);
          ctx.lineTo(.5, -.94);
          ctx.lineTo(.06, -.2);
          ctx.lineTo(-.74, -.27);
          ctx.closePath();
        }, '#ecd0ff', 0);
        art(() => {
          ctx.moveTo(1, -.25);
          ctx.lineTo(.65, .7);
          ctx.lineTo(0, .52);
          ctx.closePath();
        }, '#d091eb', 0);ctx.restore()
      }
      function boneLink(x, y, u, v, r){
        let angle=Math.atan2(v-y, u-x), len=Math.hypot(v-y, u-x);
        ctx.save();ctx.translate(x, y);ctx.rotate(angle);ctx.scale(len/10, r);
        art(() => {
          ctx.moveTo(0, -2);
          ctx.quadraticCurveTo(4, -.6, 9, -1.9);
          ctx.quadraticCurveTo(12, -2, 11, 0);
          ctx.quadraticCurveTo(12, 2, 9, 2);
          ctx.quadraticCurveTo(5, .5, 0, 2);
          ctx.quadraticCurveTo(-2, 2, -1, 0);
          ctx.quadraticCurveTo(-2, -2, 0, -2);
          ctx.closePath();
        }, B, .85);
        art(() => {
          ctx.moveTo(0, 1);
          ctx.quadraticCurveTo(5, 0, 10, .8);
          ctx.lineTo(10, 1.6);
          ctx.quadraticCurveTo(5, .7, 0, 1.6);
          ctx.closePath();
        }, S, 0);ctx.restore()
      }
      // A short split mantle opens over the pelvis.
      art(() => {
        ctx.moveTo(-14, -16);
        ctx.quadraticCurveTo(-12, -2, -23, 11);
        ctx.lineTo(-10, 9);
        ctx.lineTo(-7, 12);
        ctx.lineTo(1, 8);
        ctx.lineTo(12, 12);
        ctx.lineTo(18, 9);
        ctx.quadraticCurveTo(11, -1, 12, -18);
        ctx.closePath();
      }, D, 1.4);
      art(() => {
        ctx.moveTo(-11, -11);
        ctx.lineTo(-15, 7);
        ctx.lineTo(-9, 5);
        ctx.lineTo(-5, 9);
        ctx.lineTo(-3, -4);
        ctx.moveTo(7, -9);
        ctx.lineTo(10, 6);
        ctx.lineTo(15, 9);
        ctx.lineTo(10, -12);
      }, P, 0);
      for(const t of [-1, 1]){
        ctx.save();ctx.scale(t, 1);
        boneLink(3, 0, 9, 6, 1.12);boneLink(9, 7, 10, 15, .95);
        dot(9, 6, 2.6, I);dot(9, 6, 1.8, G);
        art(() => {
          ctx.moveTo(8, 13);
          ctx.lineTo(12, 13);
          ctx.lineTo(12, 15);
          ctx.lineTo(16, 17);
          ctx.quadraticCurveTo(17, 19, 14, 19);
          ctx.lineTo(8, 19);
          ctx.closePath();
        }, B);
        art(() => {
          ctx.moveTo(10, 17);
          ctx.lineTo(10, 19);
          ctx.moveTo(12, 17);
          ctx.lineTo(12, 19);
          ctx.moveTo(14, 17);
          ctx.lineTo(14, 19);
        }, null, .6);
        ctx.restore()
      }
      art(() => {
        ctx.moveTo(-7, -3);
        ctx.quadraticCurveTo(0, 0, 7, -3);
        ctx.lineTo(6, 2);
        ctx.lineTo(1, 5);
        ctx.lineTo(-5, 3);
        ctx.closePath();
      }, B);
      art(() => {
        ctx.moveTo(-7, -5);
        ctx.lineTo(6, -5);
        ctx.lineTo(7, -1);
        ctx.lineTo(-6, 0);
        ctx.closePath();
      }, P);
      art(() => {
        ctx.moveTo(-3, -4);
        ctx.lineTo(2, -4);
        ctx.lineTo(2, -1);
        ctx.lineTo(-3, -1);
        ctx.closePath();
      }, G, .6);
      boneLink(-1, -24, 0, -4, 1.28);
      art(() => {
        ctx.moveTo(-3, -19);
        ctx.lineTo(1, -19);
        ctx.moveTo(-3, -17);
        ctx.lineTo(1, -17);
      }, null, .8, S);
      for(let j=0;j<3;j++){
        ctx.save();ctx.translate(-.6, -14+3.7*j);ctx.scale(1-j*.14, 1);
        art(() => {
          ctx.moveTo(-9, -2);
          ctx.quadraticCurveTo(-4, -2, 0, 0);
          ctx.quadraticCurveTo(4, -2, 9, -2);
          ctx.quadraticCurveTo(8, 2, 1, 3);
          ctx.lineTo(0, 2);
          ctx.lineTo(-1, 3);
          ctx.quadraticCurveTo(-9, 2, -9, -2);
          ctx.closePath();
        }, B, .9);
        ctx.restore()
      }
      boneLink(-10, -16, -15, -8, 1.05);boneLink(10, -16, 16, -8, 1.1);boneLink(16, -8, 24, -12, .92);
      art(() => {
        ctx.moveTo(-17, -13);
        ctx.lineTo(-13, -20);
        ctx.quadraticCurveTo(-1, -15, 10, -21);
        ctx.lineTo(15, -15);
        ctx.lineTo(11, -12);
        ctx.lineTo(3, -15);
        ctx.lineTo(0, -12);
        ctx.lineTo(-9, -15);
        ctx.closePath();
      }, P, 1.2);
      art(() => {
        ctx.moveTo(-15, -14);
        ctx.lineTo(-12, -18);
        ctx.lineTo(-1, -14);
        ctx.lineTo(10, -19);
        ctx.lineTo(13, -15);
      }, null, 1.3, G);
      dot(-1, -14, 2.65, G);gem(-1, -14, 1.94);
      // Ash haft and swept bone blade.
      ctx.save();ctx.translate(23, -10);ctx.rotate(.115);
      art(() => {
        ctx.moveTo(-1.5, 28);
        ctx.lineTo(-1.5, -24);
        ctx.lineTo(1.5, -24);
        ctx.lineTo(1.5, 28);
        ctx.closePath();
      }, '#835535');
      art(() => {
        ctx.moveTo(0, 26);
        ctx.lineTo(0, 8);
        ctx.moveTo(0, -5);
        ctx.lineTo(0, -19);
      }, null, .85, G);
      art(() => {
        ctx.moveTo(-2, -22);
        ctx.quadraticCurveTo(5, -32, 17, -26);
        ctx.quadraticCurveTo(8, -26, 3, -15);
        ctx.lineTo(-2, -16);
        ctx.closePath();
      }, B, 1.3);
      art(() => {
        ctx.moveTo(-1, -18);
        ctx.quadraticCurveTo(7, -26, 13, -26);
        ctx.quadraticCurveTo(7, -24, 3, -16);
        ctx.closePath();
      }, S, 0);
      art(() => {
        ctx.moveTo(-2, -18);
        ctx.lineTo(3, -18);
        ctx.lineTo(2, -14);
        ctx.lineTo(-2, -14);
        ctx.closePath();
      }, G, .9);dot(0, -16, 1.35, D);
      art(() => {
        ctx.moveTo(-4, -3);
        ctx.quadraticCurveTo(-4, -6, 1, -5);
        ctx.lineTo(3, -4);
        ctx.lineTo(3, 2);
        ctx.lineTo(0, 3);
        ctx.lineTo(-4, 1);
        ctx.closePath();
      }, B);
      art(() => {
        ctx.moveTo(0, -2);
        ctx.lineTo(3, -2);
        ctx.moveTo(0, 0);
        ctx.lineTo(3, 0);
        ctx.moveTo(-4, 0);
        ctx.lineTo(-1, -3);
      }, null, .85);
      ctx.restore();
      // Shield in a three-quarter view.
      ctx.save();ctx.translate(-16, -3);ctx.rotate(-.16);
      art(() => {
        ctx.moveTo(-10, -8);
        ctx.lineTo(0, -12);
        ctx.lineTo(9, -8);
        ctx.lineTo(8, 3);
        ctx.quadraticCurveTo(7, 9, 0, 14);
        ctx.quadraticCurveTo(-9, 9, -10, 1);
        ctx.closePath();
      }, G, 1.35);
      art(() => {
        ctx.moveTo(-8, -7);
        ctx.lineTo(0, -10);
        ctx.lineTo(7, -7);
        ctx.lineTo(6, 3);
        ctx.quadraticCurveTo(4, 9, 0, 11);
        ctx.quadraticCurveTo(-7, 6, -8, 0);
        ctx.closePath();
      }, D, .85);
      art(() => {
        ctx.moveTo(0, -9);
        ctx.lineTo(-7, -6);
        ctx.lineTo(-6, 1);
        ctx.lineTo(0, 9);
        ctx.closePath();
      }, P, 0);
      art(() => {
        ctx.moveTo(-6, -5);
        ctx.lineTo(0, -1);
        ctx.lineTo(5, -5);
        ctx.moveTo(-5, 2);
        ctx.lineTo(0, 8);
        ctx.lineTo(4, 2);
      }, null, 1.1, G);
      art(() => {
        ctx.moveTo(0, -7);
        ctx.lineTo(4, -1);
        ctx.lineTo(0, 5);
        ctx.lineTo(-4, -1);
        ctx.closePath();
      }, G, .85);gem(0, -1, 2.4);ctx.restore();
      // Tilted temple and a rising corner to the grin.
      ctx.save();ctx.translate(-1, -31);ctx.rotate(-.105);
      art(() => {
        ctx.moveTo(-12, -6);
        ctx.quadraticCurveTo(-7, -14, 8, -10);
        ctx.quadraticCurveTo(15, -8, 12, 1);
        ctx.lineTo(10, 4);
        ctx.lineTo(8, 5);
        ctx.lineTo(7, 10);
        ctx.quadraticCurveTo(1, 13, -7, 10);
        ctx.lineTo(-8, 6);
        ctx.lineTo(-12, 4);
        ctx.quadraticCurveTo(-15, 0, -12, -6);
        ctx.closePath();
      }, B, 1.45);
      art(() => {
        ctx.moveTo(-12, -6);
        ctx.lineTo(-8, -4);
        ctx.lineTo(-9, 1);
        ctx.lineTo(-6, 4);
        ctx.lineTo(-11, 3);
        ctx.lineTo(-13, 0);
        ctx.closePath();
      }, S, 0);
      art(() => {
        ctx.moveTo(-12, -6);
        ctx.lineTo(-8, -7);
        ctx.lineTo(-10, -2);
        ctx.lineTo(-9, 2);
        ctx.lineTo(-12, 1);
        ctx.closePath();
      }, G, .65);
      art(() => {
        ctx.moveTo(-9, -4);
        ctx.quadraticCurveTo(-6, -6, -1, -3);
        ctx.quadraticCurveTo(0, 3, -5, 3);
        ctx.quadraticCurveTo(-10, 3, -9, -4);
        ctx.closePath();
        ctx.moveTo(2, -3);
        ctx.quadraticCurveTo(7, -6, 11, -4);
        ctx.quadraticCurveTo(11, 2, 6, 2);
        ctx.quadraticCurveTo(2, 2, 2, -3);
        ctx.closePath();
      }, I, .8);
      gem(-5, -.9, 2.82);gem(6, -1.35, 2.66);
      art(() => {
        ctx.moveTo(0, 0);
        ctx.lineTo(-1.6, 3);
        ctx.lineTo(.4, 2.6);
        ctx.lineTo(2, 3);
        ctx.closePath();
      }, I, .42);
      art(() => {
        ctx.moveTo(-8, 4);
        ctx.quadraticCurveTo(0, 7, 9, 3);
        ctx.lineTo(7, 8);
        ctx.quadraticCurveTo(0, 12, -6, 8);
        ctx.closePath();
      }, I, .9);
      for(let i=-3;i<=3;i++){
        ctx.save();ctx.translate(.6+i*2, 6.05-i*i*.162-i*.09);ctx.rotate(-i*.13);
        art(() => {
          ctx.moveTo(-.8, 0);
          ctx.lineTo(.85, 0);
          ctx.lineTo(.7, 2.6);
          ctx.lineTo(-.75, 2.6);
          ctx.closePath();
        }, i===-2||i===3?G:'#fff2ce', 0);ctx.restore()
      }
      art(() => {
        ctx.moveTo(-10, -5);
        ctx.quadraticCurveTo(-4, -6, -2, -4);
        ctx.moveTo(3, -5);
        ctx.lineTo(9, -6);
      }, null, 1.25, G);
      // Three turned corners, folded felt, pinned stone.
      art(() => {
        ctx.moveTo(-19, -15);
        ctx.lineTo(-8, -11);
        ctx.quadraticCurveTo(-4, -13, 0, -20);
        ctx.quadraticCurveTo(4, -14, 9, -12);
        ctx.lineTo(19, -16);
        ctx.quadraticCurveTo(19, -8, 13, -6);
        ctx.quadraticCurveTo(-1, -3, -14, -6);
        ctx.quadraticCurveTo(-19, -8, -19, -15);
        ctx.closePath();
      }, D, 1.5);
      art(() => {
        ctx.moveTo(-15, -11);
        ctx.lineTo(-7, -8);
        ctx.lineTo(0, -17);
        ctx.lineTo(7, -9);
        ctx.lineTo(16, -13);
        ctx.lineTo(13, -7);
        ctx.quadraticCurveTo(0, -5, -13, -7);
        ctx.closePath();
      }, P, 0);
      art(() => {
        ctx.moveTo(-17, -12);
        ctx.lineTo(-12, -7);
        ctx.quadraticCurveTo(0, -4, 13, -7);
        ctx.lineTo(17, -13);
        ctx.moveTo(-5, -11);
        ctx.lineTo(0, -17);
        ctx.lineTo(5, -11);
      }, null, 1.15, G);
      art(() => {
        ctx.moveTo(-1, -13);
        ctx.lineTo(0, -15);
        ctx.lineTo(2, -11);
        ctx.closePath();
      }, L, 0);
      dot(-10, -9, 3.4, I);dot(-10, -9, 2.83, G);gem(-10, -9, 2.05);
      ctx.restore();ctx.restore();
    }
    function scorpionBody(minister = false, young = false) {
      const shell = minister ? '#986755' : e.ranged ? '#936d67' : '#ad8065',
        highlight = minister ? '#bf9375' : '#c7a181';
      const k = minister ? 1.18 : 1;
      ctx.save();
      ctx.scale(k, k);
      // Rear tail arches above the carapace. The shell occludes its root.
      const tail = [
        [0, 5],
        [-14, -5],
        [-23, -20],
        [-23, -33],
        [-17, -43],
        [-5, -46],
        [6, -40],
      ];
      for (let i = 0; i < tail.length - 1; i++) {
        line([tail[i], tail[i + 1]], '#674e46', 8 - i * 0.5);
        oval(tail[i + 1][0], tail[i + 1][1], 4.5 - i * 0.25, 4.8 - i * 0.3, shell);
        fillOval(tail[i + 1][0] - 1, tail[i + 1][1] - 1, 2, 2, highlight, 0.45);
      }
      shaped('#e1cc9e', () => {
        ctx.moveTo(3, -43);
        ctx.quadraticCurveTo(15, -44, 13, -30);
        ctx.quadraticCurveTo(9, -37, 5, -36);
      });
      // Far legs precede the shell; paired tapered segments meet at real sockets.
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const y = -7 + i * 5,
            reach = 29 + i * 2;
          shaped(shell, () => {
            ctx.moveTo(side * 12, y - 2);
            ctx.quadraticCurveTo(side * 24, y - 2, side * reach, y + 4);
            ctx.lineTo(side * (reach + 5), y + 12);
            ctx.lineTo(side * (reach + 2), y + 12);
            ctx.lineTo(side * (reach - 2), y + 6);
            ctx.lineTo(side * 14, y + 2);
          });
          oval(side * (reach - 2), y + 4, 2.6, 2.2, highlight);
        }
      shaped(shell, () => {
        ctx.moveTo(-12, 7);
        ctx.bezierCurveTo(-24, 6, -26, -6, -13, -13);
        ctx.quadraticCurveTo(0, -19, 14, -12);
        ctx.bezierCurveTo(27, -6, 23, 7, 12, 10);
        ctx.quadraticCurveTo(0, 15, -12, 7);
      });
      for (let y = -6; y < 11; y += 5) {
        line(
          [
            [-16, y],
            [0, y + 3],
            [16, y],
          ],
          '#704d43',
          1.1,
        );
        line(
          [
            [-9, y - 1],
            [0, y],
            [9, y - 1],
          ],
          highlight,
          1,
        );
      }
      for (const side of [-1, 1]) {
        line(
          [
            [side * 14, -9],
            [side * 22, -18],
            [side * 27, -24],
          ],
          '#6c5148',
          8,
        );
        line(
          [
            [side * 14, -9],
            [side * 22, -18],
            [side * 27, -24],
          ],
          shell,
          5.8,
        );
        oval(side * 22, -18, 4, 3.5, highlight);
        shaped(highlight, () => {
          ctx.moveTo(side * 24, -26);
          ctx.bezierCurveTo(side * 26, -35, side * 37, -36, side * 39, -31);
          ctx.lineTo(side * 32, -29);
          ctx.lineTo(side * 38, -25);
          ctx.bezierCurveTo(side * 37, -18, side * 28, -18, side * 24, -26);
        });
        line(
          [
            [side * 29, -29],
            [side * 32, -26],
          ],
          '#755348',
          1,
        );
      }
      oval(0, -11, 12, 7, shell);
      for (const x of [-5, 5]) {
        oval(x, -13, young ? 2.7 : 1.9, young ? 3.3 : 2.3, '#302c2c');
        fillOval(x - 0.5, -14, 0.7, 1, '#e7c482');
      }
      line(
        [
          [-5, -6],
          [0, -4],
          [5, -6],
        ],
        '#65483e',
        1,
      );
      if (minister || e.captainProfile === 'supply-crown') {
        line(
          [
            [-14, -4],
            [0, 4],
            [14, -4],
          ],
          '#51465a',
          4,
        );
        poly(
          [
            [0, -7],
            [5, -2],
            [0, 3],
            [-5, -2],
          ],
          '#b78db6',
        );
        for (const x of [-11, 11]) oval(x, -3, 1.2, 1.2, gold);
      } else if (e.ranged) {
        softRect(-10, -1, 7, 6, '#754c4c', 2);
        softRect(4, -1, 7, 6, '#754c4c', 2);
      }
      ctx.restore();
    }
    function treasuryMoneyBag() {
      // The tied neck stays at the existing hand; the pouch hangs below it.
      shaped('#927453', () => {
        ctx.moveTo(-3, 0);
        ctx.bezierCurveTo(-4, 3, -9, 4, -8, 8);
        ctx.quadraticCurveTo(-7, 12, 0, 12);
        ctx.quadraticCurveTo(8, 12, 8, 7);
        ctx.quadraticCurveTo(7, 3, 3, 0);
        ctx.lineTo(4, -4);
        ctx.quadraticCurveTo(0, -2, -4, -4);
        ctx.closePath();
      });
      shaped(
        '#b39770',
        () => {
          ctx.moveTo(-2, 2);
          ctx.quadraticCurveTo(-6, 5, -5, 9);
          ctx.quadraticCurveTo(-3, 11, 0, 10);
          ctx.quadraticCurveTo(-2, 6, -2, 2);
        },
        0.5,
      );
      line(
        [
          [-3, 1],
          [3, 1],
        ],
        '#5b4938',
        1.4,
      );
      line(
        [
          [3, 1],
          [5, 3],
          [4, 5],
        ],
        '#d0bb94',
        0.8,
      );
      // A silver Crown stamp, not a gold coin or a currency letter.
      poly(
        [
          [-4, 4],
          [-2, 5],
          [0, 2.5],
          [2, 5],
          [4, 4],
          [3, 8],
          [-3, 8],
        ],
        '#cbd4d6',
      );
      line(
        [
          [-3, 8],
          [3, 8],
        ],
        '#f0f3ed',
        1,
      );
    }

    function treasuryHammer() {
      line(
        [
          [26, -27],
          [20, 17],
        ],
        '#6c533b',
        5,
      );
      line(
        [
          [24, -26],
          [19, 15],
        ],
        '#b79664',
        2,
      );
      poly(
        [
          [16, -37],
          [38, -37],
          [42, -31],
          [37, -21],
          [15, -23],
        ],
        '#7d8b89',
      );
      poly(
        [
          [16, -37],
          [38, -37],
          [42, -31],
          [20, -31],
        ],
        '#b8c2b5',
      );
      line(
        [
          [20, -29],
          [37, -28],
        ],
        '#535f5e',
        1.1,
      );
      for (const x of [22, 29, 35]) oval(x, -26, 1.2, 1.2, '#c9cbb1');
    }

    function governorAxe(x = 28, metal = '#a5afb0') {
      line(
        [
          [x, -29],
          [x - 6, 15],
        ],
        '#8f704f',
        3.5,
      );
      poly(
        [
          [x - 1, -29],
          [x + 12, -35],
          [x + 14, -19],
          [x - 3, -20],
        ],
        metal,
      );
      line(
        [
          [x + 12, -33],
          [x + 14, -21],
        ],
        '#d6d8c6',
        1.6,
      );
    }

    function mountainBody() {
      humanoid('#846c52', '#acaa7d', 1.55, false);
      craftAt(-23, -1, 1, treasuryMoneyBag);
      grip(-23, -1, '#a5a678');
      // Muscular neck, cheek planes and curved horn roots belong to this mountain people.
      oval(0, -22, 10, 7, '#92966d');
      face(0, -30, '#b3b284', 1.5, true);
      shaped('#bec093', () => {
        ctx.moveTo(-9, -27);
        ctx.quadraticCurveTo(0, -21, 10, -27);
        ctx.quadraticCurveTo(8, -18, 0, -19);
        ctx.quadraticCurveTo(-9, -19, -9, -27);
      });
      line(
        [
          [-6, -24],
          [5, -24],
        ],
        '#686b50',
        1.2,
      );
      for (const side of [-1, 1]) {
        shaped(bone, () => {
          ctx.moveTo(side * 9, -36);
          ctx.quadraticCurveTo(side * 18, -38, side * 18, -47);
          ctx.quadraticCurveTo(side * 24, -35, side * 12, -32);
        });
        oval(side * 16, -35, 3, 3, '#898c6a');
        softPoly(
          [
            [side * 10, -18],
            [side * 20, -21],
            [side * 23, -12],
            [side * 13, -10],
          ],
          '#8d9186',
          3,
        );
      }
      softRect(-12, -15, 24, 14, '#6b715f', 3);
      line(
        [
          [-11, -12],
          [10, -12],
        ],
        '#b1b29b',
        1.2,
      );
      softRect(-15, 0, 30, 4, '#584735', 1);
      softRect(-7, -6, 14, 9, '#846949', 2);
      line(
        [
          [-5, -4],
          [5, -4],
        ],
        gold,
        1,
      );
      oval(0, -1, 2, 1, gold);
      treasuryHammer();
      grip(23, -4, '#a5a678');
    }
    function spectralScholar() {
      shaped('#3c5f63', () => {
        ctx.moveTo(-11, -22);
        ctx.quadraticCurveTo(-19, -7, -20, 12);
        ctx.quadraticCurveTo(-12, 17, -3, 12);
        ctx.quadraticCurveTo(8, 18, 19, 11);
        ctx.quadraticCurveTo(16, -9, 10, -23);
      });
      for (const x of [-10, 0, 10])
        line(
          [
            [x * 0.6, -17],
            [x, 9],
          ],
          '#8cafa4',
          1.3,
        );
      face(0, -29, '#a7bfb0', 1, true);
      shaped('#466b70', () => {
        ctx.moveTo(-11, -24);
        ctx.bezierCurveTo(-16, -35, -7, -46, 1, -47);
        ctx.quadraticCurveTo(12, -43, 13, -25);
        ctx.lineTo(8, -29);
        ctx.quadraticCurveTo(7, -39, 0, -38);
        ctx.quadraticCurveTo(-8, -39, -8, -27);
      });
      line(
        [
          [-10, -26],
          [-6, -39],
          [0, -43],
          [8, -36],
          [11, -26],
        ],
        '#89a9a1',
        1.2,
      );
      line(
        [
          [23, -29],
          [23, 19],
        ],
        '#768f89',
        3,
      );
      oval(23, -29, 4, 4, gold);
      line(
        [
          [15, 11],
          [17, 18],
          [23, 23],
          [30, 18],
          [32, 11],
        ],
        '#a0b7aa',
        3.5,
      );
      line(
        [
          [-9, -18],
          [-16, -9],
          [-14, -2],
        ],
        '#668e88',
        6,
      );
      line(
        [
          [10, -18],
          [17, -9],
          [21, -5],
        ],
        '#668e88',
        6,
      );
      grip(21, -5, '#a1bbad');
      grip(-14, -2, '#a1bbad');
      softRect(-20, -4, 13, 10, '#5f6659', 1.5);
      line(
        [
          [-19, -2],
          [-9, -2],
        ],
        '#c3c6a9',
        1,
      );
      for (const x of [-11, 6])
        line(
          [
            [x, 8],
            [x + 2, 11],
          ],
          '#a9b8a4',
          1,
        );
    }
    function humanoid(color, head = skin, bulk = 1, withHands = true) {
      for (const side of [-1, 1]) {
        shaped('#444b42', () => {
          ctx.moveTo(side * 2 * bulk, 0);
          ctx.lineTo(side * 9 * bulk, 0);
          ctx.quadraticCurveTo(side * 10 * bulk, 7, side * 9 * bulk, 13);
          ctx.lineTo(side * 3 * bulk, 13);
        });
        oval(side * 7 * bulk, 13, 5 * bulk, 3, '#3b3930');
        line(
          [
            [side * 5 * bulk, 6],
            [side * 5.5 * bulk, 10],
          ],
          '#878c74',
          0.9,
        );
      }
      shaped(color, () => {
        ctx.moveTo(-10 * bulk, 4);
        ctx.bezierCurveTo(-12 * bulk, -3, -13 * bulk, -13, -9 * bulk, -18);
        ctx.quadraticCurveTo(0, -23, 9 * bulk, -18);
        ctx.bezierCurveTo(13 * bulk, -13, 12 * bulk, -3, 10 * bulk, 4);
        ctx.quadraticCurveTo(0, 8, -10 * bulk, 4);
      });
      fillOval(-5 * bulk, -7, 5 * bulk, 11, '#1d3027', 0.14);
      line(
        [
          [-7 * bulk, -15],
          [-4 * bulk, -6],
          [-6 * bulk, 2],
        ],
        '#e3d5b1',
        0.7,
      );
      oval(0, -20, 4 * bulk, 5, head);
      face(0, -29, head, bulk);
      for (const side of [-1, 1]) {
        shaped(color, () => {
          ctx.moveTo(side * 8 * bulk, -18);
          ctx.quadraticCurveTo(side * 14 * bulk, -19, side * 15 * bulk, -10);
          ctx.lineTo(side * 17 * bulk, -3);
          ctx.quadraticCurveTo(side * 17 * bulk, 1, side * 12 * bulk, -1);
          ctx.lineTo(side * 10 * bulk, -9);
          ctx.lineTo(side * 7 * bulk, -14);
        });
        line(
          [
            [side * 12 * bulk, -10],
            [side * 14 * bulk, -7],
          ],
          '#d5c6a4',
          0.8,
        );
        if (withHands) grip(side * 15 * bulk, -1, head);
      }
      softRect(-10 * bulk, -1, 20 * bulk, 3, '#665238', 1);
      softRect(-2, -1, 4, 3, '#baa16b', 0.5);
    }

    function orcBody(rank) {
      const governor = rank === 'governor',
        inspector = rank === 'inspector',
        officer = governor || inspector || e.form === 'ringleader',
        crown = !!e.crownTroop,
        hide = governor ? '#89936a' : inspector ? '#9ca477' : '#929b70',
        shadow = '#687651',
        light = '#b5bd8c',
        cloth = crown ? '#54485f' : officer ? '#79504a' : e.ranged ? '#77604e' : '#746656',
        metal = crown ? '#9da9b0' : governor ? '#a5afb0' : '#888e88';
      if (crown && e.ranged) backQuiver(-24, -27, 1.2);
      const shape = (color, trace) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        trace();
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      // The governor's long mantle and his admirer’s shorter, carefully copied one.
      if (officer)
        shape(governor ? '#603b3d' : '#81514a', () => {
          ctx.moveTo(-15, -23);
          ctx.quadraticCurveTo(-25, -12, governor ? -25 : -21, 12);
          ctx.quadraticCurveTo(-10, 16, 0, 10);
          ctx.quadraticCurveTo(11, 16, governor ? 25 : 21, 12);
          ctx.quadraticCurveTo(25, -12, 14, -23);
        });
      // Bent knees, greaves and splayed, weight-bearing boots.
      for (const side of [-1, 1]) {
        line(
          [
            [side * 7, 0],
            [side * 9, 7],
            [side * 10, 13],
          ],
          '#4a4c40',
          8,
        );
        oval(side * 11, 13, 7, 3.7, '#4e4235');
        softRect(side * 9 - 3, 4, 6, 6, officer ? metal : '#655747', 2);
        line(
          [
            [side * 9 - 2, 6],
            [side * 9 + 2, 6],
          ],
          '#b49b76',
          1,
        );
      }
      shape(cloth, () => {
        ctx.moveTo(-14, -22);
        ctx.bezierCurveTo(-19, -15, -16, -3, -13, 4);
        ctx.quadraticCurveTo(0, 9, 13, 4);
        ctx.bezierCurveTo(17, -6, 18, -16, 13, -22);
        ctx.quadraticCurveTo(0, -28, -14, -22);
      });
      fillOval(5, -11, 9, 13, '#c6ae87', 0.13);
      // Deltoids connect to elbows and exposed knuckles; no floating stick arms.
      for (const side of [-1, 1]) {
        shape(side < 0 ? shadow : hide, () => {
          ctx.moveTo(side * 12, -23);
          ctx.bezierCurveTo(side * 21, -25, side * 24, -18, side * 22, -12);
          ctx.quadraticCurveTo(side * 27, -5, side * 23, 1);
          ctx.quadraticCurveTo(side * 18, 4, side * 16, -2);
          ctx.quadraticCurveTo(side * 17, -8, side * 15, -12);
          ctx.quadraticCurveTo(side * 10, -18, side * 12, -23);
        });
        softRect(side < 0 ? -24 : 17, -9, 7, 6, '#58483b', 2);
        line(
          [
            [side * 19, -7],
            [side * 23, -6],
          ],
          '#b1a082',
          1.3,
        );
        line(
          [
            [side * 19, 0],
            [side * 23, 0],
          ],
          shadow,
          1,
        );
        // Curved iron shoulder cups, with hard rivets and hammered rims.
        shape(side < 0 ? metal : '#727e77', () => {
          ctx.moveTo(side * 10, -22);
          ctx.quadraticCurveTo(side * 19, -30, side * 25, -21);
          ctx.lineTo(side * 23, -15);
          ctx.quadraticCurveTo(side * 16, -15, side * 11, -18);
        });
        line(
          [
            [side * 13, -21],
            [side * 19, -24],
            [side * 23, -21],
          ],
          '#b9bca5',
          1.4,
        );
        fillOval(side * 21, -18, 1.2, 1.2, '#dbc397');
        if (officer) {
          // Conspicuous paired horn fittings tie captain and boss together.
          shape(bone, () => {
            ctx.moveTo(side * 20, -26);
            ctx.quadraticCurveTo(side * 28, -26, side * 29, -34);
            ctx.quadraticCurveTo(side * 31, -22, side * 23, -21);
          });
        }
      }
      if (governor || e.guard || crown) softRect(-10, -20, 20, 19, '#687471', 4);
      else softRect(-9, -17, 18, 16, '#5e5141', 3);
      line(
        [
          [-10, -19],
          [9, -4],
        ],
        officer ? '#b07660' : '#a58b62',
        officer ? 4 : 3,
      );
      softRect(-13, 0, 26, 4, '#493e33', 1.5);
      softRect(-2, 0, 5, 4, '#bd9f66', 1);
      for (const x of officer ? [-6, 0, 6] : [0]) fillOval(x, -12, 1.5, 1.5, '#dac28e');
      if (crown) {
        softRect(-7, -19, 14, 14, metal, 2);
        poly(
          [
            [0, -19],
            [5, -14],
            [0, -8],
            [-5, -14],
          ],
          '#74434e',
        );
        fillOval(0, -14, 1.6, 1.6, '#e8cf94');
        for (const side of [-1, 1]) softRect(side * 11 - 3, 3, 6, 7, '#74434e', 1.5);
      }
      // Thick neck and ears sit behind a single continuous head and jaw contour.
      oval(0, -23, 7, 6, shadow);
      for (const side of [-1, 1]) {
        shape(hide, () => {
          ctx.moveTo(side * 9, -35);
          ctx.quadraticCurveTo(side * 15, -39, side * 19, -36);
          ctx.quadraticCurveTo(side * 17, -29, side * 10, -29);
        });
        line(
          [
            [side * 12, -32],
            [side * 16, -35],
          ],
          '#697555',
          1.5,
        );
      }
      shape(hide, () => {
        ctx.moveTo(-11, -36);
        ctx.bezierCurveTo(-10, -46, 8, -46, 12, -36);
        ctx.bezierCurveTo(15, -30, 14, -22, 8, -19);
        ctx.quadraticCurveTo(0, -16, -8, -20);
        ctx.bezierCurveTo(-14, -22, -15, -31, -11, -36);
      });
      fillOval(-4, -34, 5, 7, light, 0.33);
      // Low hairline, receding at the temples; face stays open even in TRUE form.
      shape('#383c31', () => {
        ctx.moveTo(-11, -36);
        ctx.quadraticCurveTo(-12, -47, 1, -46);
        ctx.quadraticCurveTo(12, -45, 12, -36);
        ctx.lineTo(7, -39);
        ctx.quadraticCurveTo(0, -42, -7, -39);
      });
      if (officer || crown) {
        line(
          [
            [-9, -40],
            [0, -42],
            [9, -40],
          ],
          governor ? '#c3ab77' : '#a6aaa0',
          2.5,
        );
        if (governor) softRect(-3, -47, 6, 6, '#c2a472', 1.5);
      }
      if (inspector) {
        line(
          [
            [1, -43],
            [3, -50],
            [6, -43],
          ],
          '#363c32',
          5,
        );
      } else if (e.ranged && !governor) {
        line(
          [
            [-8, -39],
            [-4, -42],
            [2, -40],
          ],
          '#665039',
          3,
        );
      }
      // High-contrast sockets, amber eyes and a heavy, angled brow.
      for (const side of [-1, 1]) {
        oval(side * 5.5, -33, 3.3, 2.2, '#30372b');
        fillOval(side * 5.5, -32.8, 1.8, 1.2, '#e2c27b');
        fillOval(side * 5.5 + 0.6, -32.7, 0.7, 1.1, '#1f2820');
        line(
          [
            [side * 9, -36],
            [side * 3, inspector ? (side < 0 ? -34 : -38) : e.ranged ? -36 : -34.5],
          ],
          shadow,
          2.7,
        );
      }
      oval(0, -28, 4, 3.2, '#9aa173');
      for (const x of [-2, 2]) fillOval(x, -27, 0.8, 0.6, '#4f5c3e');
      oval(0, -23, 9.5, 4.3, '#a6ac7c');
      line(
        [
          [-7, -23],
          [0, inspector ? -21 : e.ranged ? -22 : -23.7],
          [7, inspector ? -25 : e.ranged ? -24 : -23],
        ],
        '#46503a',
        1.5,
      );
      for (const side of [-1, 1])
        shape(bone, () => {
          ctx.moveTo(side * 5, -21);
          ctx.quadraticCurveTo(side * 9, -23, side * 8, -29);
          ctx.quadraticCurveTo(side * 5, -27, side * 4, -22);
        });
      if (governor)
        line(
          [
            [9, -37],
            [7, -30],
          ],
          '#d0b28b',
          1.3,
        );
      else if (inspector) {
        // Smaller copied cheek stripe, cocked brow and the officious ledger.
        line(
          [
            [10, -31],
            [10, -27],
          ],
          '#965c4a',
          2,
        );
        softRect(-29, -5, 13, 17, '#71513a', 1.8);
        softRect(-27, -3, 9, 13, '#c3af83', 1);
        for (const y of [0, 4, 8])
          line(
            [
              [-25, y],
              [-20, y],
            ],
            '#6c5b42',
            1,
          );
        oval(-22, -6, 2, 1.4, '#b0aaa0');
      }
      // Real equipment retains deliberate cutting edges and the existing role.
      if (crown && e.ranged && !officer) {
        bow(27, -7);
        grip(26, -5, hide);
      } else if (inspector) {
        line(
          [
            [29, -28],
            [23, 15],
          ],
          '#71523d',
          4,
        );
        for (const y of [0, 4, 8])
          line(
            [
              [23, y],
              [27, y + 1],
            ],
            '#b39766',
            1.2,
          );
        oval(29, -31, 8, 9, '#65777a');
        for (const [x, y, dx, dy] of [
          [22, -35, -5, -4],
          [35, -35, 6, -5],
          [29, -39, 0, -7],
          [36, -28, 6, 2],
          [22, -27, -5, 3],
        ])
          poly(
            [
              [x - 2, y + 1],
              [x + dx, y + dy],
              [x + 2, y - 1],
            ],
            '#bbc2ad',
          );
        line(
          [
            [27, -37],
            [25, -30],
            [28, -25],
          ],
          '#c3c6ae',
          1.3,
        );
      } else if (governor || e.ranged) {
        const x = inspector ? 27 : 28;
        governorAxe(x, metal);
        if (e.ranged && !officer) {
          softRect(-21, -4, 8, 12, '#6e493b', 2);
          line(
            [
              [-19, -12],
              [-14, -3],
            ],
            '#a68258',
            3,
          );
          poly(
            [
              [-20, -14],
              [-12, -17],
              [-12, -9],
            ],
            metal,
          );
        }
      } else {
        sword(21, -5);
        if (crown) shield(-22, -1, '#74434e');
      }
      if (officer) {
        grip(23, -2, hide);
        line(
          [
            [24, -29],
            [28, -28],
          ],
          '#e1ddc4',
          1.1,
        );
        line(
          [
            [-8, -13],
            [5, -3],
          ],
          '#d2b18a',
          0.7,
        );
      } else {
        line(
          [
            [-9, -10],
            [-8, -4],
          ],
          '#bca47c',
          0.65,
        );
        line(
          [
            [7, -11],
            [8, -4],
          ],
          '#bca47c',
          0.65,
        );
      }
    }
    function frontierRaider() {
      // One complete irregular marksman, not a hooded archer under a second
      // Crown soldier. All Frontier variants share one bow and one back quiver.
      const officer = e.form === 'ringleader',
        coat = e.guard ? '#746b5c' : '#8c7860',
        clothShadow = '#5b5144',
        leather = '#6e503a',
        face = '#c3a086';
      const shape = (color, trace) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        trace();
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      // Short, loose half-cloak; the bow arm remains free.
      shape('#605447', () => {
        ctx.moveTo(-8, -24);
        ctx.bezierCurveTo(-18, -24, -18, -4, -22, 7);
        ctx.quadraticCurveTo(-15, 11, -7, 4);
        ctx.lineTo(-3, -19);
      });
      backQuiver(-18, -21);

      // Trouser knees and worn soft boots give a mobile, planted stance.
      line(
        [
          [-6, 1],
          [-8, 8],
          [-11, 14],
        ],
        '#555449',
        6,
      );
      line(
        [
          [5, 1],
          [7, 8],
          [10, 13],
        ],
        '#626053',
        6,
      );
      oval(-11, 14, 5, 2.5, '#4a3e32');
      oval(11, 14, 5, 2.5, '#4a3e32');
      shape(coat, () => {
        ctx.moveTo(-8, -22);
        ctx.quadraticCurveTo(1, -25, 9, -20);
        ctx.quadraticCurveTo(11, -10, 10, 5);
        ctx.quadraticCurveTo(1, 9, -11, 5);
        ctx.quadraticCurveTo(-10, -6, -12, -16);
        ctx.quadraticCurveTo(-13, -20, -8, -22);
      });
      line(
        [
          [-4, -18],
          [-3, -4],
          [-5, 4],
        ],
        '#a08b70',
        1.2,
      );
      line(
        [
          [5, -14],
          [7, -5],
        ],
        clothShadow,
        1.2,
      );
      // Sleeves fold at the elbows, with bare hands at the string and grip.
      line(
        [
          [-9, -18],
          [-13, -10],
          [-4, -12],
        ],
        ink,
        6.5,
      );
      line(
        [
          [-9, -18],
          [-13, -10],
          [-4, -12],
        ],
        coat,
        4.5,
      );
      line(
        [
          [8, -18],
          [13, -13],
          [19, -12],
        ],
        ink,
        6.5,
      );
      line(
        [
          [8, -18],
          [13, -13],
          [19, -12],
        ],
        coat,
        4.5,
      );
      softRect(11, -15, 5, 4, leather, 1.5); // A leather bracer, not a pauldron.
      line(
        [
          [-10, -20],
          [7, -2],
        ],
        leather,
        2.2,
      ); // Single quiver strap.
      line(
        [
          [-10, 0],
          [9, 0],
        ],
        '#b29a70',
        2,
      );
      softRect(6, 1, 6, 6, '#6c533e', 2); // One small field pouch.
      line(
        [
          [7, 3],
          [11, 3],
        ],
        '#aa8b60',
        1,
      );
      // A soft hood follows the skull, without an iron helmet above it.
      shape('#756653', () => {
        ctx.moveTo(-11, -25);
        ctx.bezierCurveTo(-13, -34, -10, -43, -3, -45);
        ctx.quadraticCurveTo(8, -46, 12, -35);
        ctx.lineTo(12, -25);
        ctx.lineTo(6, -29);
        ctx.lineTo(-6, -29);
      });
      line(
        [
          [-9, -33],
          [-5, -40],
          [3, -42],
          [9, -35],
        ],
        '#a38f73',
        1.5,
      );
      // Angular adult jaw, brow and stubble, framed by cloth rather than plates.
      softPoly(
        [
          [-7, -34],
          [-3, -37],
          [5, -36],
          [8, -31],
          [6, -23],
          [1, -20],
          [-5, -23],
          [-8, -28],
        ],
        face,
        3,
      );
      line(
        [
          [-6, -34],
          [-3, -35],
          [5, -34],
          [7, -30],
        ],
        '#514434',
        1.5,
      );
      line(
        [
          [-5, -31],
          [-2, -30],
        ],
        '#534b3e',
        1.3,
      );
      line(
        [
          [2, -30],
          [5, -31],
        ],
        '#534b3e',
        1.3,
      );
      fillOval(-3, -29, 0.8, 1, '#292e27');
      fillOval(4, -29, 0.8, 1, '#292e27');
      line(
        [
          [1, -29],
          [0, -26],
          [2, -26],
        ],
        '#9a7b64',
        0.9,
      );
      line(
        [
          [-2, -23],
          [3, -23],
        ],
        '#776550',
        1.2,
      );
      line(
        [
          [-4, -22],
          [1, -20.5],
          [5, -23],
        ],
        '#8a7961',
        1.4,
      );
      // Dust scarf rests below the chin. Faction/rank is a cloth detail only.
      softPoly(
        [
          [-9, -23],
          [-4, -20],
          [5, -21],
          [9, -24],
          [8, -18],
          [0, -17],
          [-8, -19],
        ],
        '#a08a6d',
        2,
      );
      if (e.crownTroop)
        line(
          [
            [-11, -17],
            [-14, -12],
          ],
          '#89554e',
          2.5,
        );
      if (officer) {
        for (const y of [-18, -15])
          line(
            [
              [-9, y],
              [-5, y + 1],
            ],
            '#c5aa7b',
            1.4,
          );
      }
      // One working recurve bow, its single string and one nocked arrow.
      ctx.strokeStyle = '#bd9c68';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(20, -35);
      ctx.bezierCurveTo(19, -30, 29, -24, 29, -12);
      ctx.bezierCurveTo(29, 0, 20, 6, 20, 11);
      ctx.stroke();
      line(
        [
          [20, -35],
          [3, -12],
          [20, 11],
        ],
        '#d9c7a3',
        1,
      );
      line(
        [
          [2, -12],
          [33, -12],
        ],
        '#cbb286',
        1.1,
      );
      poly(
        [
          [33, -13.5],
          [36, -12],
          [33, -10.5],
        ],
        '#a4aaa1',
      );
      oval(20, -12, 3, 2.6, face);
      oval(2, -12, 2.7, 2.1, face);
      line(
        [
          [19, -10],
          [22, -10],
        ],
        '#8b6b50',
        0.8,
      );
      line(
        [
          [-8, -10],
          [-7, -4],
          [-2, -2],
        ],
        '#bda77e',
        0.65,
      );
      line(
        [
          [8, -13],
          [10, -8],
        ],
        '#c1a982',
        0.7,
      );
      line(
        [
          [-14, -5],
          [-12, -4],
        ],
        '#bca080',
        0.7,
      );
    }
    // One organic species body for melee, thrower and guard variants.
    function ogreBody(ranged) {
      const hide = '#b2a684',
        shadow = '#8b8063',
        light = '#c8bb96';
      const cloth = e.crownTroop ? '#55485f' : ranged ? '#777469' : '#8d7a5f';
      const shape = (color, trace) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        trace();
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      if (e.crownTroop && ranged) backQuiver(-30, -27, 1.35);
      // Weight-bearing legs and broad boots under a rounded, heavy torso.
      for (const side of [-1, 1]) {
        line(
          [
            [side * 8, -1],
            [side * 10, 12],
          ],
          '#575548',
          9,
        );
        oval(side * 10 + 1, 12, 8, 4, '#4d493e');
      }
      shape(cloth, () => {
        ctx.moveTo(-17, -24);
        ctx.bezierCurveTo(-12, -30, 11, -30, 18, -23);
        ctx.bezierCurveTo(24, -13, 23, 0, 17, 5);
        ctx.bezierCurveTo(5, 9, -11, 8, -19, 3);
        ctx.bezierCurveTo(-23, -5, -24, -17, -17, -24);
      });
      fillOval(7, -10, 12, 15, '#e1cfa2', 0.13);
      // Connected deltoids, elbows and curled hands, rather than stick arms.
      for (const side of [-1, 1]) {
        shape(side < 0 ? shadow : hide, () => {
          ctx.moveTo(side * 15, -26);
          ctx.bezierCurveTo(side * 24, -29, side * 29, -19, side * 27, -12);
          ctx.bezierCurveTo(side * 32, -7, side * 31, 1, side * 25, 3);
          ctx.bezierCurveTo(side * 19, 4, side * 18, -2, side * 20, -8);
          ctx.bezierCurveTo(side * 17, -15, side * 12, -18, side * 15, -26);
        });
        line(
          [
            [side * 23, -3],
            [side * 28, -2],
          ],
          '#776d53',
          1,
        );
        line(
          [
            [side * 23, 0],
            [side * 27, 1],
          ],
          '#776d53',
          1,
        );
        fillOval(side * 22, -19, 3, 6, light, 0.23);
      }
      // Curved belt follows the belly; its buckle stays readable at game scale.
      shape('#62513f', () => {
        ctx.moveTo(-21, -2);
        ctx.quadraticCurveTo(0, 4, 21, -2);
        ctx.lineTo(20, 3);
        ctx.quadraticCurveTo(0, 9, -20, 3);
      });
      rect(-3, 0, 6, 5, '#b69c67');
      rect(-1.5, 1, 3, 2.5, '#665743');
      // Ears, squat neck, broad bald skull and fleshy lower jaw.
      oval(-13, -32, 5, 6, shadow);
      oval(13, -32, 5, 6, hide);
      oval(0, -26, 10, 9, shadow);
      shape(hide, () => {
        ctx.moveTo(-13, -33);
        ctx.bezierCurveTo(-15, -48, 12, -49, 14, -35);
        ctx.bezierCurveTo(18, -26, 11, -18, 0, -19);
        ctx.bezierCurveTo(-10, -18, -16, -24, -13, -33);
      });
      fillOval(-4, -39, 7, 4, light, 0.4);
      oval(-6, -32, 4, 2.3, '#706b53');
      oval(6, -32, 4, 2.3, '#706b53');
      oval(-6, -32, 1.2, 1.3, '#e4cf8f');
      oval(6, -32, 1.2, 1.3, '#e4cf8f');
      line(
        [
          [-10, -35],
          [-3, -34],
        ],
        shadow,
        3,
      );
      line(
        [
          [3, -34],
          [10, -35],
        ],
        shadow,
        3,
      );
      oval(0, -28, 5, 4, '#bcac83');
      for (const x of [-2.5, 2.5]) fillOval(x, -27, 1.2, 1, '#615c48');
      line(
        [
          [-8, -23],
          [0, -24],
          [8, -23],
        ],
        '#665d48',
        1.6,
      );
      for (const side of [-1, 1])
        shape(bone, () => {
          ctx.moveTo(side * 7, -22);
          ctx.quadraticCurveTo(side * 13, -24, side * 10, -30);
          ctx.quadraticCurveTo(side * 8, -27, side * 5, -24);
        });
      // Preserve the existing weapon identities, without extra armor or lore.
      if (e.crownTroop && ranged) {
        bow(30, -7);
        grip(29, -5, hide);
      } else if (ranged) {
        shape('#68675e', () => {
          ctx.moveTo(-16, -25);
          ctx.quadraticCurveTo(-29, -28, -28, -14);
          ctx.quadraticCurveTo(-20, -12, -12, -19);
        });
        line(
          [
            [-16, -21],
            [14, 1],
          ],
          '#aa8b61',
          3,
        );
        shape('#705946', () => {
          ctx.moveTo(-28, -4);
          ctx.quadraticCurveTo(-19, -8, -13, -1);
          ctx.lineTo(-14, 12);
          ctx.quadraticCurveTo(-22, 17, -29, 9);
        });
        for (const [x, y, r] of [
          [-24, -3, 4],
          [-18, -1, 3],
          [-25, 3, 3],
        ])
          oval(x, y, r, r * 0.8, '#92918a');
        line(
          [
            [27, -4],
            [33, -25],
            [29, -32],
          ],
          '#b69a70',
          2,
        );
        oval(29, -32, 5, 4, '#85867f');
      } else {
        line(
          [
            [26, 2],
            [30, -28],
          ],
          '#96744e',
          6,
        );
        shape('#816647', () => {
          ctx.moveTo(24, -23);
          ctx.bezierCurveTo(17, -32, 22, -43, 31, -41);
          ctx.bezierCurveTo(40, -39, 39, -29, 33, -22);
        });
        line(
          [
            [26, -36],
            [27, -29],
          ],
          '#ad9161',
          1.5,
        );
        for (const y of [-23, -19])
          line(
            [
              [26, y],
              [33, y + 1],
            ],
            '#c2b28c',
            2,
          );
        oval(26, -2, 5, 4, hide);
      }
      for (const side of [-1, 1]) {
        line(
          [
            [side * 22, -3],
            [side * 28, -2],
          ],
          '#675f49',
          0.8,
        );
        line(
          [
            [side * 20, -19],
            [side * 23, -22],
          ],
          light,
          0.9,
        );
      }
      line(
        [
          [-15, -13],
          [-14, -5],
          [-10, -3],
        ],
        '#b4a17a',
        0.8,
      );
    }
    function skull(x = 0, y = -28, r = 8) {
      oval(x, y, r, r, bone);
      rect(x - r * 0.6, y + 4, r * 1.2, 6, bone);
      oval(x - 3, y, 2, 2, ink);
      oval(x + 3, y, 2, 2, ink);
      line(
        [
          [x - 3, y + 7],
          [x + 3, y + 7],
        ],
        ink,
        1,
      );
    }
    function littleMarshal() {
      // Miniature of Veyra's approved ivory parade kit; keep the pet's large head
      // and short, armored arms rather than shrinking the adult silhouette.
      const plate = '#dbd9c9',
        light = '#f3edda',
        trim = '#ccac69',
        shadow = '#929e9c',
        cloth = '#685974';
      for (const side of [-1, 1]) oval(side * 9, 11, 6, 3, shadow);
      shaped(cloth, () => {
        ctx.moveTo(-10, -12);
        ctx.lineTo(10, -12);
        ctx.quadraticCurveTo(12, 0, 16, 8);
        ctx.quadraticCurveTo(0, 16, -16, 8);
        ctx.quadraticCurveTo(-12, 0, -10, -12);
      });
      line(
        [
          [-13, 9],
          [0, 12],
          [13, 9],
        ],
        trim,
        0.9,
      );
      for (const side of [-1, 1]) {
        softPoly(
          [
            [side * 4, -1],
            [side * 12, -2],
            [side * 14, 5],
            [side * 8, 8],
            [side * 4, 6],
          ],
          plate,
          1,
        );
        line(
          [
            [side * 11, 0],
            [side * 12, 4],
            [side * 8, 6],
          ],
          trim,
          0.8,
        );
        line(
          [
            [side * 12, -13],
            [side * 15, -7],
            [side * 16, -1],
          ],
          shadow,
          6,
        );
        softPoly(
          [
            [side * 11, -16],
            [side * 18, -14],
            [side * 20, -10],
            [side * 15, -8],
            [side * 11, -10],
          ],
          plate,
          1,
        );
        line(
          [
            [side * 13, -14],
            [side * 17, -13],
          ],
          trim,
          0.9,
        );
        oval(side * 15, -6, 3.4, 2.7, plate);
        softRect(side * 16 - 3, -5, 6, 7, plate, 1);
        line(
          [
            [side * 16 - 2, -1],
            [side * 16 + 2, -1],
          ],
          trim,
          0.8,
        );
      }
      softPoly(
        [
          [-10, -16],
          [0, -19],
          [10, -16],
          [9, -5],
          [0, -2],
          [-9, -5],
        ],
        plate,
        2,
      );
      line(
        [
          [-8, -14],
          [0, -16],
          [8, -14],
        ],
        light,
        1.5,
      );
      line(
        [
          [-8, -5],
          [0, -3],
          [8, -5],
        ],
        trim,
        1,
      );
      softRect(-9, -2, 18, 3, '#574a43', 0.5);
      softRect(-2, -2, 4, 3, trim, 0.4);
      poly(
        [
          [0, -15],
          [3, -11],
          [0, -7],
          [-3, -11],
        ],
        trim,
      );
      fillOval(0, -11, 1.1, 1.5, '#83749c');
      // A single face: blonde crop, blue almond eyes and shaped rose lips.
      oval(0, -28, 16, 15, shadow);
      oval(0, -27, 12.5, 13, '#d5ad94');
      shaped('#dfcfb3', () => {
        ctx.moveTo(-12, -33);
        ctx.quadraticCurveTo(-13, -44, 3, -41);
        ctx.quadraticCurveTo(14, -41, 12, -29);
        ctx.lineTo(8, -32);
        ctx.quadraticCurveTo(5, -40, -3, -34);
        ctx.lineTo(-11, -30);
      });
      for (const side of [-1, 1]) {
        const x = side * 5,
          y = -28;
        shaped('#f3e7d8', () => {
          ctx.moveTo(x - 3, y);
          ctx.quadraticCurveTo(x, y - 3.2, x + 3, y);
          ctx.quadraticCurveTo(x, y + 2.8, x - 3, y);
        });
        fillOval(x, y, 1.55, 2.15, '#5f829d');
        fillOval(x, y + 0.1, 0.7, 1.7, '#2c343b');
        fillOval(x - 0.5, y - 0.7, 0.5, 0.6, '#fff6e4');
        line(
          [
            [x - 2.6, -32],
            [x, -33],
            [x + 2.5, -32],
          ],
          '#8a765d',
          0.8,
        );
        shaped(plate, () => {
          ctx.moveTo(side * 12, -36);
          ctx.lineTo(side * 15, -34);
          ctx.lineTo(side * 14, -19);
          ctx.lineTo(side * 10, -16);
          ctx.lineTo(side * 11, -24);
        });
        line(
          [
            [side * 13, -33],
            [side * 12.5, -22],
            [side * 11, -19],
          ],
          trim,
          0.8,
        );
      }
      line(
        [
          [0, -26],
          [-0.5, -23.5],
          [0.8, -23.5],
        ],
        '#ae7f68',
        0.6,
      );
      expressionLips(-0.25, -25, false, false, '#a94058');
      shaped(plate, () => {
        ctx.moveTo(-15, -37);
        ctx.quadraticCurveTo(0, -51, 15, -37);
        ctx.lineTo(12, -35);
        ctx.quadraticCurveTo(0, -45, -12, -35);
      });
      line(
        [
          [-12, -38],
          [0, -44],
          [12, -38],
        ],
        trim,
        1,
      );
      softPoly(
        [
          [-3, -43],
          [0, -48],
          [3, -43],
          [2, -40],
          [-2, -40],
        ],
        trim,
        0.6,
      );
      oval(0, -43, 1, 1.6, '#856b96');
      shield(-16, -1, shadow);
      marshalSpear(20, 0.75);
      // The gauntlet reaches the existing spear grip without lengthening the arm.
      softRect(16, -1, 5.5, 4, light, 1);
      line(
        [
          [17, 1],
          [20.5, 1],
        ],
        shadow,
        0.6,
      );
    }

    function craftedPet(family) {
      if (!Object.hasOwn(R.petCompanions, family)) return false;
      // Shared Canvas/Pixi ground presentation owns pet contact shading.
      if (family === 'citadel') {
        littleMarshal();
        return true;
      }
      const eyes = (x, y, gap = 6) => {
        for (const side of [-1, 1]) {
          oval(x + side * gap, y, 3, 4, '#2d4140');
          fillOval(x + side * gap - 0.8, y - 1.2, 1.2, 1.5, '#fff0cf');
        }
      };
      const smile = (x, y) => {
        ctx.strokeStyle = '#42514a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.quadraticCurveTo(x, y + 3, x + 3, y);
        ctx.stroke();
      };
      if (family === 'cindermaw') {
        craftAt(0, 0, 0.8, () => scorpionBody(false, true));
        return true;
      }
      if (family === 'thorn') {
        shaped('#9d896a', () => {
          ctx.moveTo(-12, 1);
          ctx.quadraticCurveTo(-29, -3, -27, -14);
          ctx.quadraticCurveTo(-17, -6, -12, -5);
        });
        oval(-1, -2, 18, 12, '#a38d6c');
        for (const x of [-11, 11]) {
          oval(x, 3, 6, 8, '#b9a27b');
          oval(x + 1, 9, 7, 3.5, '#c4b08a');
          for (const dx of [-2, 1])
            line(
              [
                [x + dx, 8],
                [x + dx + 1, 11],
              ],
              '#81775b',
              0.6,
            );
        }
        oval(8, -18, 17, 16, '#b9a27e');
        for (const side of [-1, 1])
          shaped('#9b805f', () => {
            const x = side < 0 ? -3 : 22;
            ctx.moveTo(x - 5, -27);
            ctx.quadraticCurveTo(x - 6, -44, x + 3, -37);
            ctx.lineTo(x + 7, -26);
          });
        oval(15, -10, 12, 7, '#d9c59a');
        eyes(10, -21);
        oval(22, -12, 3, 2.5, '#3b433a');
        smile(15, -7);
        for (const [x, y] of [
          [-14, -10],
          [-6, -13],
          [2, -10],
        ])
          shaped('#718956', () => {
            ctx.moveTo(x - 4, y + 3);
            ctx.quadraticCurveTo(x - 6, y - 7, x, y - 9);
            ctx.quadraticCurveTo(x + 7, y - 1, x + 3, y + 3);
          });
        line(
          [
            [-2, -31],
            [8, -34],
            [19, -31],
          ],
          '#6e533b',
          2,
        );
        for (const x of [0, 17]) {
          const flip = x === 0 ? -1 : 1;
          line(
            [
              [x, -32],
              [x + flip * 2, -39],
              [x + flip * 5, -43],
            ],
            '#ddcba0',
            2,
          );
          line(
            [
              [x + flip * 2, -38],
              [x + flip * 7, -38],
            ],
            '#ddcba0',
            1.3,
          );
          oval(x, -32, 2.2, 1.5, '#967447');
        }
        return true;
      }
      if (family === 'mire') {
        shaped('#74946e', () => {
          ctx.moveTo(-11, 0);
          ctx.quadraticCurveTo(-25, -7, -33, -3);
          ctx.quadraticCurveTo(-27, 7, -9, 9);
        });
        oval(0, -1, 19, 12, '#85a27a');
        for (const x of [-12, 12]) {
          oval(x, 4, 7, 7, '#93ae80');
          oval(x + 2, 10, 8, 3, '#a8bb89');
          for (const dx of [-3, 0, 3])
            line(
              [
                [x + dx, 9],
                [x + dx + 3, 12],
              ],
              '#627c58',
              0.8,
            );
        }
        oval(9, -16, 19, 14, '#94ae82');
        oval(17, -7, 19, 8, '#becb99');
        eyes(11, -20, 7);
        line(
          [
            [4, -5],
            [29, -5],
          ],
          '#566f50',
          1.2,
        );
        smile(19, -3);
        for (const x of [13, 25]) oval(x, -11, 1, 1, '#526a4c');
        for (const x of [-15, -6, 2])
          softPoly(
            [
              [x, -10],
              [x + 3, -17],
              [x + 8, -10],
            ],
            '#60794f',
            1.4,
          );
        return true;
      }
      if (family === 'abyss') {
        for (const side of [-1, 1]) {
          shaped('#8b6895', () => {
            ctx.moveTo(side * 7, -12);
            ctx.quadraticCurveTo(side * 16, -36, side * 25, -32);
            ctx.quadraticCurveTo(side * 34, -29, side * 36, -16);
            ctx.quadraticCurveTo(side * 24, -21, side * 20, -7);
          });
          line(
            [
              [side * 7, -13],
              [side * 20, -31],
              [side * 34, -17],
            ],
            '#c19dab',
            1.4,
          );
          line(
            [
              [side * 20, -31],
              [side * 20, -9],
            ],
            '#c19dab',
            1,
          );
          oval(side * 20, -30, 2, 2, '#b894a7');
        }
        shaped('#85618d', () => {
          ctx.moveTo(-9, 6);
          ctx.quadraticCurveTo(-23, 20, -29, 8);
          ctx.quadraticCurveTo(-24, 24, -5, 15);
        });
        oval(0, -2, 17, 17, '#8a6897');
        oval(1, 2, 10, 12, '#b0a0b4');
        for (const side of [-1, 1]) {
          oval(side * 12, 8, 7, 5, '#9c7ca3');
          line(
            [
              [side * 12, -9],
              [side * 16, 1],
            ],
            '#9c7ca3',
            5,
          );
          for (const dx of [-2, 2])
            line(
              [
                [side * 12 + dx, 9],
                [side * 12 + dx + 1, 13],
              ],
              bone,
              1,
            );
        }
        oval(4, -24, 18, 16, '#9b79a4');
        oval(12, -15, 16, 8, '#b999af');
        eyes(6, -28, 7);
        oval(22, -17, 1, 1, '#66556b');
        smile(14, -12);
        for (const side of [-1, 1])
          shaped(bone, () => {
            ctx.moveTo(side * 10, -35);
            ctx.quadraticCurveTo(side * 15, -48, side * 17, -43);
            ctx.lineTo(side * 14, -33);
          });
        return true;
      }
      if (family === 'mine') {
        for (const side of [-1, 1]) {
          softRect(side * 9 - 6, 0, 12, 10, '#879b8b', 2);
          softRect(side * 10 - 8, 7, 16, 7, '#728b7e', 2);
          softPoly(
            [
              [side * 12, -19],
              [side * 22, -15],
              [side * 23, 0],
              [side * 15, 2],
            ],
            '#8fa799',
            2,
          );
          line(
            [
              [side * 16, -9],
              [side * 21, -10],
            ],
            '#c0cbb0',
            1,
          );
        }
        softPoly(
          [
            [-15, -3],
            [-18, -20],
            [-7, -26],
            [11, -24],
            [17, -11],
            [13, 2],
          ],
          '#a7baa5',
          2,
        );
        softPoly(
          [
            [-14, -25],
            [-13, -42],
            [9, -44],
            [17, -34],
            [12, -23],
          ],
          '#b6c5ab',
          2,
        );
        poly(
          [
            [-13, -40],
            [-7, -42],
            [-7, -27],
            [-13, -27],
          ],
          '#d0d6ba',
        );
        eyes(1, -32);
        for (const x of [-5, 7]) fillOval(x, -32, 1.5, 2, '#e5c578');
        poly(
          [
            [-6, -13],
            [0, -21],
            [7, -13],
            [0, -4],
          ],
          '#e6c67f',
        );
        line(
          [
            [-4, -13],
            [0, -17],
            [3, -12],
          ],
          '#fff0b9',
          1,
        );
        return true;
      }
      const colors = {
        crypt: ['#756781', bone],
        archive: ['#5d8588', '#aec3b5'],
        ridge: ['#a2835d', '#b5b488'],
        warlord: ['#936c5b', '#a2ae7c'],
        darklord: ['#65516f', '#bdb4b8'],
      }[family];
      if (!colors) return false;
      const [cloth, skinColor] = colors;
      shaped(cloth, () => {
        ctx.moveTo(-10, -17);
        ctx.quadraticCurveTo(-17, -8, -17, 9);
        ctx.quadraticCurveTo(0, 15, 17, 9);
        ctx.quadraticCurveTo(15, -9, 10, -17);
      });
      for (const side of [-1, 1]) {
        line(
          [
            [side * 7, 1],
            [side * 10, 9],
          ],
          family === 'crypt' ? bone : cloth,
          6,
        );
        oval(side * 10, 10, 7, 4, '#6d6d60');
        line(
          [
            [side * 10, -13],
            [side * 14, -5],
            [side * 16, -1],
          ],
          cloth,
          6,
        );
        grip(side * 16, -1, skinColor);
      }
      oval(0, -26, 16, 15, skinColor);
      eyes(0, -29);
      smile(0, -18);
      line(
        [
          [-9, 2],
          [9, 2],
        ],
        '#c6ad78',
        2,
      );
      if (family === 'crypt') {
        tricornHat(-38, 1.05);
        oval(0, -23, 1.6, 2, '#75776c');
        for (const x of [-5, 0, 5])
          line(
            [
              [x, -19],
              [x, -16],
            ],
            '#929580',
            0.7,
          );
        for (const y of [-10, -5])
          line(
            [
              [-7, y],
              [0, y + 1],
              [7, y],
            ],
            bone,
            1.5,
          );
        line(
          [
            [20, -31],
            [20, 11],
          ],
          '#ae9770',
          2.5,
        );
        oval(20, -32, 5, 4, '#b6adc2');
        grip(18, -2, bone);
        line(
          [
            [-14, -9],
            [-11, -4],
          ],
          bone,
          2,
        );
      } else if (family === 'archive') {
        shaped('#52777f', () => {
          ctx.moveTo(-16, -28);
          ctx.quadraticCurveTo(-17, -45, -3, -48);
          ctx.quadraticCurveTo(15, -49, 18, -28);
          ctx.lineTo(12, -30);
          ctx.quadraticCurveTo(2, -44, -10, -31);
        });
        line(
          [
            [-13, -31],
            [-5, -43],
            [6, -41],
            [14, -31],
          ],
          '#9ab6aa',
          1.2,
        );
        softRect(-19, -8, 15, 11, '#9da98d', 1.5);
        line(
          [
            [-12, -7],
            [-12, 2],
          ],
          '#ddd4b0',
          1,
        );
        staffAnchor(21);
        grip(18, -2, skinColor);
      } else if (family === 'ridge') {
        for (const side of [-1, 1])
          shaped(bone, () => {
            ctx.moveTo(side * 10, -35);
            ctx.quadraticCurveTo(side * 20, -39, side * 18, -45);
            ctx.quadraticCurveTo(side * 24, -34, side * 13, -31);
          });
        line(
          [
            [-10, -32],
            [-4, -31],
          ],
          '#7b805d',
          1.4,
        );
        line(
          [
            [4, -31],
            [10, -32],
          ],
          '#7b805d',
          1.4,
        );
        oval(0, -23, 4, 3, '#c3c192');
        softRect(-9, -13, 18, 11, '#7c775d', 2);
        craftAt(1.75, 2, 0.75, treasuryHammer);
        grip(19, -1, skinColor);
        craftAt(-16, -1, 0.85, treasuryMoneyBag);
        grip(-16, -1, skinColor);
      } else if (family === 'warlord') {
        for (const side of [-1, 1]) {
          softPoly(
            [
              [side * 11, -33],
              [side * 24, -36],
              [side * 14, -26],
            ],
            '#a2ae7c',
            2,
          );
          shaped(bone, () => {
            ctx.moveTo(side * 6, -19);
            ctx.quadraticCurveTo(side * 11, -22, side * 9, -27);
            ctx.lineTo(side * 5, -22);
          });
        }
        line(
          [
            [-10, -32],
            [-3, -30],
          ],
          '#647850',
          2,
        );
        line(
          [
            [3, -30],
            [10, -32],
          ],
          '#647850',
          2,
        );
        oval(0, -23, 5, 3, '#bdbe8a');
        softRect(-9, -13, 18, 12, '#765340', 2);
        line(
          [
            [-10, -15],
            [9, -2],
          ],
          '#c6a170',
          2,
        );
        craftAt(1.75, 0.5, 0.75, () => governorAxe());
        grip(19, -1, skinColor);

        shaped('#778b85', () => {
          ctx.moveTo(-11, -34);
          ctx.quadraticCurveTo(-12, -45, 0, -46);
          ctx.quadraticCurveTo(12, -45, 11, -34);
          ctx.quadraticCurveTo(0, -38, -11, -34);
        });
        softRect(-2, -45, 4, 4, gold, 1);
      } else {
        softPoly(
          [
            [-12, -16],
            [-18, 9],
            [-8, 11],
            [0, -5],
            [9, 11],
            [18, 9],
            [12, -16],
          ],
          '#574260',
          3,
        );
        royalCrown(-38);
        line(
          [
            [-7, -31],
            [-2, -30],
          ],
          '#59605c',
          1.2,
        );
        line(
          [
            [3, -30],
            [8, -31],
          ],
          '#59605c',
          1.2,
        );
        sword(18, -7);
        grip(20, 2, skinColor);
        shield(-18, 0, '#8b6e89');
        for (const x of [-6, 6]) {
          softRect(x - 3.5, -33, 7, 4.5, '#bdb4b8', 0.4);
          line(
            [
              [x - 2.5, -29],
              [x + 2.5, -29],
            ],
            '#515655',
            1,
          );
        }
      }
      return true;
    }

    function bossPet(family) {
      craftedPet(family);
    }

    function wolf(c = '#8c9998', large = false) {
      const forestCoat = region === 2 && !large;
      // Tapered trunk, shoulder, haunch and bent hocks replace the box and four sticks.
      ctx.fillStyle = c;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-22, 2);
      ctx.bezierCurveTo(-29, -5, -24, -19, -13, -19);
      ctx.bezierCurveTo(-2, -22, 6, -17, 15, -14);
      ctx.quadraticCurveTo(23, -8, 20, 3);
      ctx.quadraticCurveTo(6, 10, -8, 6);
      ctx.quadraticCurveTo(-17, 8, -22, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-21, -10);
      ctx.quadraticCurveTo(-28, -10, -35, -20);
      ctx.quadraticCurveTo(-39, -8, -27, 1);
      ctx.lineTo(-20, 3);
      ctx.fill();
      ctx.stroke();
      for (const [x, y] of [
        [-16, 1],
        [-6, 3],
        [10, 2],
        [18, 0],
      ]) {
        line(
          [
            [x, y],
            [x - 3, y + 6],
            [x - 2, 12],
            [x + 2, 13],
          ],
          c,
          4.5,
        );
        oval(x, 13, 4.1, 1.9, c);
      }
      oval(9, -8, 9, 12, c);
      oval(-15, -3, 8, 9, c);
      if (forestCoat) {
        // Buff underside, dark dorsal guard hairs and rusty ears/legs recall American red wolves.
        shaped('#514739', () => {
          ctx.moveTo(-21, -14);
          ctx.quadraticCurveTo(-12, -23, 1, -17);
          ctx.quadraticCurveTo(7, -18, 14, -13);
          ctx.lineTo(5, -10);
          ctx.quadraticCurveTo(-9, -15, -21, -14);
        });
        oval(-1, 4, 14, 3.5, '#cbb38a');
        oval(12, -5, 5, 9, '#cbb38a');
        for (const x of [-16, -6, 10, 18])
          line(
            [
              [x - 1, 6],
              [x - 2, 11],
            ],
            '#a86c49',
            2,
          );
      }
      if (forestCoat) {
        ctx.fillStyle = c;
        ctx.strokeStyle = ink;
      }
      ctx.beginPath();
      ctx.moveTo(10, -16);
      ctx.quadraticCurveTo(8, -26, 14, -28);
      ctx.lineTo(12, -31);
      ctx.lineTo(20, -25);
      ctx.lineTo(24, -31);
      ctx.lineTo(28, -18);
      ctx.quadraticCurveTo(30, -15, 35, -12);
      ctx.quadraticCurveTo(36, -8, 31, -6);
      ctx.lineTo(18, -7);
      ctx.quadraticCurveTo(14, -8, 10, -16);
      ctx.fill();
      ctx.stroke();
      poly(
        [
          [14, -28],
          [17, -24],
          [14, -23],
        ],
        forestCoat ? '#b67a5b' : '#bdafa0',
      );
      poly(
        [
          [24, -27],
          [26, -20],
          [22, -21],
        ],
        forestCoat ? '#b67a5b' : '#bdafa0',
      );
      line(
        [
          [20, -11],
          [29, -10],
        ],
        '#5c605b',
        1.2,
      );
      oval(33, -12, 2.4, 1.6, '#343c38');
      eye(24, -18);
      line(
        [
          [-12, -12],
          [-3, -15],
          [5, -10],
        ],
        forestCoat ? '#d7bd94' : '#a9b5a6',
        1.3,
      );
      poly(
        [
          [28, -9],
          [31, -8],
          [29, -4],
        ],
        bone,
      );
      // Fur breaks follow the shoulder and haunch, with toes grounded under each hock.
      for (const [x, y] of [
        [-20, -10],
        [-11, -15],
        [2, -13],
        [12, -9],
      ])
        line(
          [
            [x, y],
            [x + 3, y + 2],
            [x + 6, y],
          ],
          forestCoat ? '#d4b98d' : '#c1c5af',
          0.8,
        );
      for (const x of [-16, -6, 10, 18])
        for (const dx of [-1, 1])
          line(
            [
              [x + dx, 12],
              [x + dx + 1, 14],
            ],
            '#53675c',
            0.6,
          );
      if (large) {
        line(
          [
            [-19, -11],
            [-6, -18],
            [11, -12],
          ],
          '#6f5c3f',
          3,
        );
        for (const [x, y, ang] of [
          [-20, -13, -0.7],
          [-12, -18, -0.3],
          [-3, -17, 0.4],
          [4, -12, 0.9],
          [10, -13, 0.5],
        ])
          craftAt(x, y, 1, () => {
            ctx.rotate(ang);
            shaped('#64804f', () => {
              ctx.moveTo(-3, 0);
              ctx.quadraticCurveTo(-7, -9, 0, -12);
              ctx.quadraticCurveTo(6, -4, 3, 2);
            });
            line(
              [
                [0, -9],
                [0, 0],
              ],
              '#a5b27a',
              0.7,
            );
          });
        line(
          [
            [10, -28],
            [18, -31],
            [26, -27],
          ],
          '#59432f',
          3,
        );
        for (const [x, y, flip] of [
          [13, -29, -1],
          [23, -28, 1],
        ]) {
          line(
            [
              [x, y],
              [x + flip * 3, y - 10],
              [x + flip * 8, y - 19],
            ],
            '#b4a16f',
            3,
          );
          line(
            [
              [x + flip * 3, y - 10],
              [x + flip * 11, y - 11],
              [x + flip * 14, y - 16],
            ],
            '#a18c62',
            2,
          );
          line(
            [
              [x + flip * 5, y - 14],
              [x + flip * 4, y - 20],
            ],
            '#b4a16f',
            1.5,
          );
          oval(x, y, 3, 2, '#876c44');
          line(
            [
              [x - 2, y - 2],
              [x + 2, y],
              [x - 2, y + 2],
            ],
            '#d6b783',
            1,
          );
        }
        // A fang pendant hangs from the woodland harness rather than growing from fur.
        line(
          [
            [-14, -12],
            [-11, -3],
          ],
          '#5b4732',
          1.3,
        );
        shaped(
          bone,
          () => {
            ctx.moveTo(-13, -4);
            ctx.lineTo(-9, -4);
            ctx.quadraticCurveTo(-8, 2, -14, 4);
            ctx.quadraticCurveTo(-11, 0, -13, -4);
          },
          0.7,
        );
      }
    }

    function crownDirewolfRider(ranged = false) {
      ctx.save();
      ctx.scale(1.14, 1.14);
      const fur = region === 2 ? '#88694e' : '#64727d',
        shade = region === 2 ? '#604936' : '#404c5a',
        bib = '#cfb993',
        steel = '#8198a3',
        trim = '#d6b579';
      ctx.save();
      ctx.translate(0, -1.5);
      ctx.scale(1.055, 1.1);
      fillOval(1, 13, 49, 5, '#141b1c', 0.42);
      function paw(x, y, c) {
        softPoly(
          [
            [x - 5, y - 5],
            [x + 2, y - 5],
            [x + 7, y - 2],
            [x + 7, y + 2],
            [x - 5, y + 2],
          ],
          c,
          1.5,
        );
        for (let t of [1, 4])
          line(
            [
              [x + t, y - 1],
              [x + t, y + 1],
            ],
            ink,
            0.8,
          );
      }
      // Far hock and foreleg are set slightly back on the ground plane.
      softPoly(
        [
          [-31, -18],
          [-12, -16],
          [-16, -4],
          [-23, 2],
          [-21, 9],
          [-28, 9],
          [-31, 0],
          [-27, -7],
        ],
        shade,
        2,
      );
      softPoly(
        [
          [24, -21],
          [39, -22],
          [36, -5],
          [39, 8],
          [32, 8],
          [28, -3],
        ],
        shade,
        2,
      );
      paw(-24, 8, shade);
      paw(36, 8, shade);
      shaped(fur, () => {
        ctx.moveTo(-28, -29);
        ctx.bezierCurveTo(-54, -37, -51, -13, -72, -18);
        ctx.quadraticCurveTo(-63, -2, -47, -8);
        ctx.lineTo(-52, -4);
        ctx.quadraticCurveTo(-32, -8, -28, -22);
      });
      fillPoly(
        [
          [-69, -16],
          [-59, -14],
          [-48, -21],
          [-52, -14],
          [-46, -15],
          [-55, -10],
          [-62, -11],
        ],
        bib,
      );
      shaped(fur, () => {
        ctx.moveTo(-41, -11);
        ctx.bezierCurveTo(-48, -29, -31, -36, -17, -32);
        ctx.lineTo(5, -32);
        ctx.lineTo(25, -42);
        ctx.lineTo(44, -27);
        ctx.quadraticCurveTo(43, -3, 28, -2);
        ctx.lineTo(25, 10);
        ctx.lineTo(17, 10);
        ctx.lineTo(16, -1);
        ctx.lineTo(12, -6);
        ctx.quadraticCurveTo(-3, -4, -15, -10);
        ctx.lineTo(-22, -9);
        ctx.lineTo(-34, 2);
        ctx.lineTo(-33, 12);
        ctx.lineTo(-41, 12);
        ctx.lineTo(-44, -1);
        ctx.lineTo(-38, -9);
      });
      fillPoly(
        [
          [-26, -12],
          [-9, -12],
          [6, -10],
          [12, -14],
          [10, -8],
          [4, -7],
          [-7, -8],
        ],
        bib,
      );
      fillPoly(
        [
          [-40, -21],
          [-35, -27],
          [-25, -29],
          [-29, -26],
          [-22, -24],
          [-34, -24],
        ],
        '#cfb99366',
      );
      line(
        [
          [-38, -9],
          [-31, -10],
          [-26, -17],
          [-28, -21],
        ],
        shade,
        2,
      );
      line(
        [
          [16, -1],
          [14, -10],
          [17, -18],
        ],
        shade,
        2,
      );
      paw(-37, 12, bib);
      paw(21, 12, bib);
      softPoly(
        [
          [5, -30],
          [13, -39],
          [11, -43],
          [25, -42],
          [30, -47],
          [29, -57],
          [41, -48],
          [48, -53],
          [47, -44],
          [54, -36],
          [67, -32],
          [64, -24],
          [49, -20],
          [44, -10],
          [40, -14],
          [32, -1],
          [30, -7],
          [21, -3],
          [24, -13],
          [17, -10],
          [19, -21],
          [10, -17],
          [13, -25],
          [6, -23],
        ],
        fur,
        1.4,
      );
      fillPoly(
        [
          [28, -33],
          [41, -30],
          [63, -31],
          [62, -25],
          [47, -21],
          [39, -15],
          [40, -21],
          [31, -11],
          [32, -17],
          [25, -13],
          [27, -21],
          [20, -18],
          [26, -27],
          [19, -26],
        ],
        bib,
      );
      fillPoly(
        [
          [9, -31],
          [21, -40],
          [18, -35],
          [30, -40],
          [22, -31],
          [25, -32],
          [15, -25],
          [17, -31],
        ],
        shade,
      );
      poly(
        [
          [31, -53],
          [38, -47],
          [34, -43],
        ],
        shade,
      );
      fillPoly(
        [
          [39, -41],
          [51, -37],
          [48, -34],
          [43, -35],
        ],
        ink,
      );
      fillPoly(
        [
          [43, -38],
          [49, -36.5],
          [46, -35],
        ],
        '#ffc04f',
      );
      line(
        [
          [40, -42],
          [49, -39],
        ],
        shade,
        1.6,
      );
      fillPoly(
        [
          [31, -43],
          [38, -40],
          [36, -37],
          [28, -39],
        ],
        shade,
      );
      softPoly(
        [
          [60, -33],
          [68, -33],
          [66, -28],
          [62, -28],
        ],
        ink,
        1,
      );
      fillPoly(
        [
          [44, -30],
          [52, -28],
          [65, -29],
          [61, -25],
          [52, -24],
        ],
        ink,
      );
      fillPoly(
        [
          [58, -27],
          [61, -27],
          [59, -24],
        ],
        '#fff4d1',
      );
      fillPoly(
        [
          [52, -27],
          [56, -27],
          [53, -21],
        ],
        '#fff4d1',
      );
      line(
        [
          [25, -37],
          [31, -27],
          [43, -19],
        ],
        ink,
        6,
      );
      line(
        [
          [25, -37],
          [31, -27],
          [43, -19],
        ],
        '#754834',
        4,
      );
      for (let [x, y] of [
        [27, -33],
        [38, -22],
      ])
        fillOval(x, y, 1, 1, trim);
      oval(32, -26, 3.4, 3.4, trim);
      oval(32, -26, 1.6, 1.6, shade);
      ctx.restore();
      ctx.translate(0, -16);
      softPoly(
        [
          [-19, -21],
          [9, -22],
          [11, -11],
          [-5, -6],
          [-20, -12],
        ],
        '#34465b',
        2,
      );
      line(
        [
          [-19, -14],
          [-5, -9],
          [9, -13],
        ],
        trim,
        1.3,
      );
      softRect(-15, -25, 24, 6, '#65432f', 2);
      if (ranged) backQuiver(-14, -41, 0.68);
      softPoly(
        [
          [-11, -44],
          [1, -49],
          [7, -40],
          [3, -26],
          [-10, -24],
        ],
        '#374b65',
        3,
      );
      poly(
        [
          [-7, -44],
          [3, -45],
          [6, -36],
          [2, -30],
          [-7, -31],
        ],
        steel,
      );
      line(
        [
          [-10, -28],
          [4, -29],
        ],
        '#754934',
        3,
      );
      oval(0, -29, 1.6, 1.6, trim);
      softPoly(
        [
          [-10, -27],
          [-3, -27],
          [9, -20],
          [4, -11],
          [-1, -12],
          [1, -18],
          [-10, -20],
        ],
        '#4c5c74',
        2,
      );
      softPoly(
        [
          [2, -20],
          [9, -19],
          [5, -11],
          [9, -9],
          [9, -7],
          [-1, -7],
        ],
        '#403532',
        1,
      );
      poly(
        [
          [2, -20],
          [9, -19],
          [6, -13],
          [1, -14],
        ],
        steel,
      );
      line(
        [
          [-1, -7],
          [10, -7],
        ],
        trim,
        1.4,
      );
      softPoly(
        [
          [-10, -48],
          [-11, -57],
          [-6, -63],
          [2, -64],
          [8, -59],
          [9, -51],
          [2, -45],
        ],
        '#495f79',
        3,
      );
      fillPoly(
        [
          [-9, -56],
          [-5, -61],
          [2, -62],
          [7, -57],
          [0, -58],
        ],
        steel,
      );
      line(
        [
          [-10, -55],
          [0, -58],
          [9, -56],
        ],
        trim,
        1.3,
      );
      poly(
        [
          [0, -56],
          [9, -55],
          [11, -51],
          [4, -46],
          [0, -48],
        ],
        steel,
      );
      line(
        [
          [1, -54],
          [9, -53],
        ],
        ink,
        2,
      );
      for (let x of [3, 5, 7])
        line(
          [
            [x, -51],
            [x, -49],
          ],
          ink,
          0.7,
        );
      line(
        [
          [34, -14],
          [14, -31],
          [8, -43],
        ],
        '#4c3525',
        1.4,
      );
      const arm = (pts, c) => {
        line(pts, ink, 6);
        line(pts, c, 4);
        oval(...pts.at(-1), 2.6, 2.6, steel);
      };
      if (ranged) {
        arm(
          [
            [2, -42],
            [12, -43],
            [23, -47],
          ],
          steel,
        );
        arm(
          [
            [-5, -42],
            [-11, -39],
            [6, -46],
          ],
          '#637f93',
        );
        line(
          [
            [15, -63],
            [6, -46],
            [18, -31],
          ],
          '#e3d5aa',
          0.8,
        );
        for (let [c, w] of [
          [ink, 3.4],
          ['#bd8953', 1.9],
        ]) {
          ctx.beginPath();
          ctx.moveTo(15, -63);
          ctx.bezierCurveTo(17, -56, 25, -59, 24, -47);
          ctx.bezierCurveTo(26, -38, 19, -37, 18, -31);
          ctx.strokeStyle = c;
          ctx.lineWidth = w;
          ctx.stroke();
        }
        line(
          [
            [5, -46],
            [34, -47],
          ],
          '#e0bc79',
          1.3,
        );
        poly(
          [
            [32, -49],
            [39, -47],
            [32, -45],
          ],
          steel,
        );
      } else {
        arm(
          [
            [2, -42],
            [10, -37],
            [15, -31],
          ],
          steel,
        );
        arm(
          [
            [-5, -42],
            [1, -36],
            [19, -40],
          ],
          steel,
        );
        timber([10, -29], [47, -62], 2);
        poly(
          [
            [45, -63],
            [56, -72],
            [50, -58],
          ],
          steel,
        );
      }
      softPoly(
        [
          [-11, -43],
          [-5, -48],
          [1, -44],
          [0, -38],
          [-10, -37],
        ],
        steel,
        2,
      );
      line(
        [
          [-10, -40],
          [-1, -41],
        ],
        trim,
        1.3,
      );
      ctx.restore();
    }
    function packCamel() {
      const coat = '#be8954',
        light = '#e2ba7c',
        dark = '#835837';
      fillOval(1, 15, 35, 4, '#242820', 0.32);
      function leg(x, y, k, c) {
        softPoly(
          [
            [x - 5, -16],
            [x + 5, -16],
            [x + 3, -7],
            [x + k + 2, 0],
            [x + k, y - 2],
            [x + k + 4, y],
            [x + k + 3, y + 2],
            [x + k - 4, y + 2],
            [x + k - 3, 1],
            [x - 4, -6],
          ],
          c,
          2,
        );
        softPoly(
          [
            [x + k - 3, y - 1],
            [x + k + 3, y - 1],
            [x + k + 6, y + 2],
            [x + k - 4, y + 2],
          ],
          '#513b2d',
          1,
        );
      }
      leg(-13, 10, 4, dark);
      leg(23, 10, 2, dark);
      line(
        [
          [-24, -24],
          [-31, -15],
          [-33, 0],
        ],
        dark,
        2,
      );
      oval(-33, 0, 2, 4, '#573a29');
      leg(-21, 14, -4, coat);
      leg(15, 14, 0, coat);
      shaped(coat, () => {
        ctx.moveTo(-27, -13);
        ctx.bezierCurveTo(-34, -33, -20, -52, -11, -40);
        ctx.quadraticCurveTo(-3, -27, 3, -40);
        ctx.quadraticCurveTo(13, -54, 21, -29);
        ctx.bezierCurveTo(31, -30, 28, -53, 39, -56);
        ctx.lineTo(46, -49);
        ctx.bezierCurveTo(38, -38, 43, -16, 25, -10);
        ctx.quadraticCurveTo(1, -2, -22, -9);
        ctx.lineTo(-24, -6);
      });
      fillPoly(
        [
          [21, -13],
          [32, -27],
          [38, -45],
          [36, -29],
          [32, -19],
          [25, -13],
          [14, -10],
          [-8, -8],
        ],
        light,
      );
      softPoly(
        [
          [33, -53],
          [32, -61],
          [38, -56],
          [44, -56],
          [50, -51],
          [57, -48],
          [58, -44],
          [54, -42],
          [42, -45],
          [38, -43],
        ],
        coat,
        2,
      );
      fillPoly(
        [
          [41, -49],
          [49, -50],
          [56, -47],
          [56, -44],
          [45, -45],
        ],
        light,
      );
      fillOval(43, -52, 1.5, 1.4, ink);
      fillOval(55, -47, 1.2, 0.9, ink);
      line(
        [
          [51, -45],
          [57, -44],
        ],
        dark,
        1,
      );
      line(
        [
          [39, -56],
          [43, -45],
          [52, -44],
          [52, -49],
        ],
        '#583b2b',
        1.7,
      );
      line(
        [
          [44, -45],
          [31, -33],
          [15, -32],
        ],
        '#deb66b',
        1.3,
      );
      oval(43, -45, 1.5, 1.5, '#dcb265');
      softPoly(
        [
          [-24, -34],
          [-5, -30],
          [15, -35],
          [22, -10],
          [0, -5],
          [-25, -10],
        ],
        '#883e30',
        2,
      );
      line(
        [
          [-23, -13],
          [-1, -8],
          [20, -13],
        ],
        '#e9bd69',
        2,
      );
      for (let x of [-15, 7]) {
        softRect(x - 9, -31, 17, 18, '#926137', 3);
        softRect(x - 9, -32, 17, 7, '#b9874f', 2);
        for (let d of [-5, 4]) {
          line(
            [
              [x + d, -32],
              [x + d, -14],
            ],
            '#573f2a',
            2,
          );
          softRect(x + d - 1.5, -25, 3, 3, '#d7ab67', 0.5);
        }
      }
      softRect(-18, -38, 30, 7, '#68877e', 3);
      for (let x of [-12, 5])
        line(
          [
            [x, -38],
            [x, -31],
          ],
          '#e2b775',
          2,
        );
    }
    function hillCart() {
      fillOval(-1, 13, 33, 5, '#29251d', 0.4);
      for (let x of [-16, 16]) wheel(x + 6, 0, 8);
      timber([16, -8], [41, 1], 3);
      poly(
        [
          [-31, -20],
          [-19, -28],
          [30, -28],
          [20, -20],
        ],
        '#624530',
      );
      poly(
        [
          [20, -20],
          [30, -28],
          [28, -10],
          [18, -3],
        ],
        '#735338',
      );
      boards(-30, -20, 50, 16, '#a17345', true);
      for (let x of [-28, -6, 18]) timber([x, -20], [x, -4], 2.4, '#795037');
      timber([-30, -21], [20, -21], 2.6, '#c0975d');
      timber([-30, -21], [-19, -28], 2.4);
      timber([-19, -28], [30, -28], 2.4);
      timber([20, -21], [30, -28], 2.4);
      timber([-29, -3], [18, -3], 3, '#60432c');
      timber([18, -4], [37, 6], 3);
      for (let x of [-21, 11]) wheel(x, 4, 10);
    }
    function hillWatch() {
      fillOval(0, 6, 35, 10, '#29251d', 0.36);
      for (let x of [-25, 25]) {
        softRect(x - 5, -2, 10, 6, '#85816e', 1);
        timber([x, -2], [x, -78], 5);
        timber([x, -5], [-x * 0.17, -46], 3);
      }
      timber([0, 9], [0, -37], 5);
      for (let x of [-25, 25]) timber([0, -12], [x, -45], 3);
      poly(
        [
          [-32, -47],
          [0, -59],
          [32, -47],
          [0, -35],
        ],
        '#b28a57',
      );
      for (let x of [-31, 31]) {
        timber([x, -47], [0, -35], 5);
        timber([x, -47], [x, -78], 3);
        let t = x < 0 ? 0 : 19;
        for (let h of [0, 8]) timber([x, -65 + h], [t, -53 + h - Math.abs(t) * 0.39], 3);
        timber([t, -35 - Math.abs(t) * 0.39], [t, -53 - Math.abs(t) * 0.39], 3);
      }
      timber([0, -35], [0, -71], 4);
      for (let x of [3, 18]) timber([x, -35 - x * 0.39], [x + 10, 12 - x * 0.39], 2.5, '#bd915c');
      for (let k = 1; k < 8; k++) timber([3 + k * 1.25, -36 + k * 5.87], [18 + k * 1.25, -42 + k * 5.87], 1.7);
      for (let x of [-39, 39]) {
        poly(
          [
            [0, -106],
            [x, -80],
            [0, -66],
          ],
          x < 0 ? '#996348' : '#724536',
        );
        for (let t of [0.46, 0.68, 0.87])
          line(
            [
              [x * t, -106 + 26 * t],
              [0, -106 + 40 * t],
            ],
            '#51372d',
            1.4,
          );
        timber([x, -80], [0, -66], 3);
        timber([0, -106], [x, -80], 2);
      }
      timber([0, -106], [0, -66], 2.4, '#c38d5b');
    }
    function packRuins() {
      const seed = Number(e.id.split('-').at(-1));
      fillOval(0, 9, 27, 5, '#263223', 0.36);
      for (let j = 0; j < 5; j++) {
        let a = -22;
        if (j < 3)
          fillPoly(
            [
              [a, 9 - j * 7],
              [a, 2 - j * 7],
              [22, 2 - j * 7],
              [22, 9 - j * 7],
            ],
            '#46483e',
          );
        for (let k = 0; k < 4; k++) {
          let w = (j % 2 ? [8, 13, 12, 11] : [14, 11, 10, 9])[k],
            y = 9 - j * 7;
          if (j < 3 || j <= 2 + ((k + seed * 2) % 3)) {
            softPoly(
              [
                [a, y],
                [a, y - 7],
                [a + w, y - 7],
                [a + w, y],
              ],
              ['#777967', '#918d74', '#818672', '#898572'][(j + k + seed) % 4],
              1,
            );
            line(
              [
                [a + 2, y - 6],
                [a + w - 2, y - 6],
              ],
              '#b7b197',
              1,
            );
            if (j >= 2 && (seed + k + j) % 3 === 1) fillOval(a + 4, y - 6, 4, 1.6, '#647340');
          }
          a += w;
        }
      }
      for (let x of [-21, 13 + (seed % 6)])
        softPoly(
          [
            [x - 4, 11],
            [x, 5],
            [x + 5, 6],
            [x + 7, 11],
          ],
          '#989378',
          1,
        );
    }
    function packDen() {
      fillOval(0, 8, 40, 8, '#293222', 0.5);
      softPoly(
        [
          [-38, 5],
          [-31, -21],
          [-12, -34],
          [19, -31],
          [32, -19],
          [39, 7],
        ],
        '#565749',
        4,
      );
      softPoly(
        [
          [-27, 6],
          [-17, -17],
          [7, -21],
          [20, -15],
          [27, 7],
        ],
        '#242822',
        5,
      );
      for (let side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          let x = side * (31 - j * 6),
            y = 10 - j * 12;
          softPoly(
            [
              [x - 9, y],
              [x - 6, y - 14],
              [x + 4, y - 16],
              [x + 10, y - 4],
              [x + 7, y + 1],
            ],
            j === 1 ? '#737460' : '#878572',
            2,
          );
          line(
            [
              [x - 6, y - 12],
              [x + 3, y - 14],
              [x + 6, y - 10],
            ],
            '#b3b093',
            1.5,
          );
        }
      }
      softPoly(
        [
          [-26, -21],
          [-13, -36],
          [13, -34],
          [25, -23],
          [12, -18],
          [-10, -20],
        ],
        '#898872',
        2,
      );
      softPoly(
        [
          [-28, -23],
          [-14, -37],
          [15, -35],
          [24, -27],
          [9, -29],
          [-2, -25],
          [-11, -29],
        ],
        '#657846',
        2,
      );
      for (let x of [-33, 27, 32, -27]) {
        softPoly(
          [
            [x - 4, 9],
            [x - 2, 3],
            [x + 3, 4],
            [x + 5, 10],
          ],
          '#6d715b',
          1,
        );
        line(
          [
            [x - 1, 4],
            [x + 3, 5],
          ],
          '#b0ae8a',
          1,
        );
      }
      fillOval(-2, 6, 23, 5, '#68512e');
      for (let k = 0; k < 16; k++) {
        let x = -18 + k * 2;
        line(
          [
            [x, 4 + (k % 5)],
            [x + 5, 6 + (k % 3)],
          ],
          k % 2 ? '#b69c59' : '#927b46',
          1.1,
        );
      }
    }
    function mineFrame() {
      for (let x of [-20, 20]) {
        softRect(x - 5, 4, 10, 7, '#858572', 1);
        timber([x, 4], [x, -36], 5);
        timber([x, -20], [x * 0.35, -36], 3);
        softRect(x - 3, -31, 6, 4, '#526060', 0.7);
      }
      timber([-27, -36], [27, -36], 6);
      oval(0, -34, 4, 4, '#7e8880');
      oval(0, -34, 1, 1, ink);
      line(
        [
          [3, -35],
          [3, -15],
          [-2, -12],
          [-4, -15],
        ],
        '#d7b981',
        1.6,
      );
    }
    function crocodile(c = '#71886a', boss = false) {
      shaped(c, () => {
        ctx.moveTo(-17, -4);
        ctx.bezierCurveTo(-29, -3, -40, -1, -51, 5);
        ctx.quadraticCurveTo(-29, 12, -15, 7);
      });
      for (const side of [-1, 1])
        for (const x of [-14, 8]) {
          shaped(c, () => {
            ctx.moveTo(x - 5, -2);
            ctx.quadraticCurveTo(x - 11, side * 10, x - 8, side * 13);
            ctx.lineTo(x + 1, side * 14);
            ctx.lineTo(x + 3, side * 10);
            ctx.lineTo(x - 4, side * 8);
            ctx.lineTo(x + 3, 1);
          });
          if (side > 0)
            for (const dx of [-3, 0, 3])
              line(
                [
                  [x + dx, 11],
                  [x + dx + 2, 14],
                ],
                bone,
                1,
              );
        }
      shaped(c, () => {
        ctx.moveTo(-23, -3);
        ctx.bezierCurveTo(-28, -17, 8, -20, 19, -7);
        ctx.quadraticCurveTo(26, 4, 16, 10);
        ctx.quadraticCurveTo(-6, 18, -23, 7);
      });
      fillOval(-2, 5, 20, 6, '#c0c68f', 0.2);
      shaped(boss ? '#a5ab7e' : '#97a979', () => {
        ctx.moveTo(14, 2);
        ctx.quadraticCurveTo(30, 0, 45, 3);
        ctx.quadraticCurveTo(48, 9, 37, 12);
        ctx.lineTo(18, 10);
        ctx.quadraticCurveTo(12, 8, 14, 2);
      });
      shaped(c, () => {
        ctx.moveTo(12, boss ? -12 : -8);
        ctx.quadraticCurveTo(16, boss ? -26 : -19, 28, boss ? -16 : -13);
        ctx.quadraticCurveTo(35, -12, 44, -8);
        ctx.quadraticCurveTo(51, -4, 45, 2);
        ctx.quadraticCurveTo(27, 5, 14, 1);
      });
      oval(23, boss ? -16 : -12, 6, boss ? 3.5 : 4, c);
      oval(25, boss ? -17 : -13, 2, 2.3, '#d8c67c');
      oval(25.5, boss ? -17 : -13, boss ? 0.7 : 1, 1.5, '#304b39');
      if (boss) {
        shaped(
          '#344b3b',
          () => {
            ctx.moveTo(18, 2);
            ctx.lineTo(46, 1);
            ctx.lineTo(42, 10);
            ctx.quadraticCurveTo(28, 13, 18, 7);
          },
          0.8,
        );
        line(
          [
            [18, -21],
            [24, -20],
            [29, -17],
          ],
          '#42563c',
          2.6,
        );
        line(
          [
            [14, -6],
            [27, -9],
            [38, -7],
          ],
          '#a8ad7a',
          1.4,
        );
      }
      line(
        [
          [17, 2],
          [32, 3],
          [45, 1],
        ],
        '#405840',
        1.2,
      );
      for (const x of boss ? [21, 27, 34, 41] : [23, 31, 39])
        softPoly(
          [
            [x, 3],
            [x + 2, boss ? 10 : 7],
            [x + 4, 3],
          ],
          bone,
          0.4,
        );
      if (boss) {
        for (const x of [25, 37])
          poly(
            [
              [x, 12],
              [x + 2, 8],
              [x + 4, 12],
            ],
            bone,
          );
        line(
          [
            [15, 11],
            [29, 16],
            [42, 13],
          ],
          '#4a603f',
          1.4,
        );
      }
      const plates = boss
        ? [
            [-22, 7],
            [-13, 11],
            [-3, 14],
            [7, 11],
            [16, 8],
          ]
        : [
            [-19, 7],
            [-8, 7],
            [3, 7],
            [12, 7],
          ];
      for (const [x, h] of plates) {
        shaped(boss ? '#7b8560' : '#596c4d', () => {
          ctx.moveTo(x, -10);
          ctx.lineTo(x + 3, -10 - h);
          if (boss) {
            ctx.lineTo(x + 6, -17);
            ctx.lineTo(x + 9, -8);
          } else ctx.quadraticCurveTo(x + 8, -13, x + 9, -8);
        });
        line(
          [
            [x + 2, -10],
            [x + 4, -12 - h * 0.5],
          ],
          '#aeb38a',
          0.8,
        );
      }
      for (const [x, y] of [
        [-14, -2],
        [-4, 1],
        [6, -3],
      ])
        softPoly(
          [
            [x - 3, y],
            [x, y - 3],
            [x + 4, y],
            [x, y + 2],
          ],
          '#9bab7b',
          1,
        );
      oval(42, -6, 1.2, 1, '#3b5340');
      line(
        [
          [-42, 5],
          [-27, 3],
          [-19, -1],
        ],
        '#a0ac7b',
        1.1,
      );
    }

    function dragon(c = '#765080') {
      // Shoulder, elbow and finger rays support curved, tensioned membranes.
      for (const side of [-1, 1]) {
        shaped(c, () => {
          ctx.moveTo(side * 10, -15);
          ctx.quadraticCurveTo(side * 15, -34, side * 29, -47);
          ctx.quadraticCurveTo(side * 47, -43, side * 55, -24);
          ctx.quadraticCurveTo(side * 43, -27, side * 39, -9);
          ctx.quadraticCurveTo(side * 29, -20, side * 24, -13);
          ctx.quadraticCurveTo(side * 18, -8, side * 10, -15);
        });
        line(
          [
            [side * 10, -14],
            [side * 18, -31],
            [side * 29, -46],
          ],
          '#b28a9d',
          3,
        );
        oval(side * 18, -31, 3, 3, '#a57c91');
        oval(side * 29, -45, 3, 3, '#b995a1');
        for (const [x, y] of [
          [53, -25],
          [39, -10],
          [24, -13],
        ])
          line(
            [
              [side * 29, -44],
              [side * x, y],
            ],
            '#c19aaa',
            1.3,
          );
        shaped(bone, () => {
          ctx.moveTo(side * 28, -47);
          ctx.quadraticCurveTo(side * 33, -54, side * 34, -49);
          ctx.lineTo(side * 31, -44);
        });
      }
      shaped(c, () => {
        ctx.moveTo(-8, 9);
        ctx.quadraticCurveTo(-22, 26, -38, 13);
        ctx.quadraticCurveTo(-28, 32, -1, 20);
        ctx.lineTo(7, 12);
      });
      for (const side of [-1, 1]) {
        oval(side * 12, 8, 9, 13, c);
        line(
          [
            [side * 10, 9],
            [side * 17, 18],
          ],
          c,
          8,
        );
        oval(side * 18, 20, 9, 4, c);
        for (const dx of [-3, 1, 5])
          softPoly(
            [
              [side * 18 + dx, 18],
              [side * 18 + dx + 1, 24],
              [side * 18 + dx + 3, 20],
            ],
            bone,
            0.5,
          );
      }
      oval(0, -8, 16, 24, c);
      oval(1, -2, 10, 18, '#af94a3');
      for (const y of [-15, -8, 0, 8])
        line(
          [
            [-6, y],
            [0, y + 2],
            [7, y],
          ],
          '#806f86',
          1,
        );
      shaped(c, () => {
        ctx.moveTo(-7, -21);
        ctx.quadraticCurveTo(-8, -37, 1, -47);
        ctx.quadraticCurveTo(12, -52, 23, -40);
        ctx.lineTo(29, -35);
        ctx.quadraticCurveTo(32, -26, 19, -25);
        ctx.lineTo(5, -25);
      });
      shaped('#a17d9a', () => {
        ctx.moveTo(12, -34);
        ctx.quadraticCurveTo(28, -39, 30, -31);
        ctx.quadraticCurveTo(26, -26, 14, -28);
      });
      for (const [x, y] of [
        [4, -45],
        [17, -44],
      ])
        shaped(bone, () => {
          ctx.moveTo(x - 3, y);
          ctx.quadraticCurveTo(x - 6, y - 14, x - 1, y - 11);
          ctx.lineTo(x + 4, y + 1);
        });
      oval(15, -39, 3, 2.6, '#dbb27c');
      oval(16, -39, 1.2, 2, '#354239');
      line(
        [
          [11, -42],
          [18, -43],
        ],
        '#4c3f60',
        2,
      );
      oval(27, -33, 1.1, 1, '#493d57');
      line(
        [
          [15, -28],
          [26, -29],
        ],
        '#4a4058',
        1,
      );
      for (const x of [18, 24])
        softPoly(
          [
            [x, -28],
            [x + 1, -25],
            [x + 3, -28],
          ],
          bone,
          0.4,
        );
      for (const side of [-1, 1]) {
        line(
          [
            [side * 10, -19],
            [side * 17, -7],
            [side * 14, 1],
          ],
          c,
          7,
        );
        oval(side * 15, 0, 5, 4, c);
        for (const dx of [-2, 2])
          line(
            [
              [side * 15 + dx, 0],
              [side * 15 + dx + 1, 4],
            ],
            bone,
            1,
          );
      }
    }

    function human(role) {
      const mage = role === 'mage',
        ranger = role === 'ranger' || role === 'archer',
        worker = role === 'worker',
        paladin = role === 'paladin';
      const cloth = mage ? '#637ca5' : ranger ? '#6e9468' : worker ? '#af9063' : '#708c9c';
      if (ranger)
        shaped('#49664d', () => {
          ctx.moveTo(-9, -22);
          ctx.quadraticCurveTo(-21, -10, -19, 11);
          ctx.quadraticCurveTo(-7, 14, 2, 7);
          ctx.lineTo(10, -20);
        });
      if (ranger) backQuiver();
      humanoid(cloth, skin, 1, false);
      grip(-15, -1);
      if (mage) {
        shaped('#596f97', () => {
          ctx.moveTo(-8, -18);
          ctx.quadraticCurveTo(-10, -2, -15, 9);
          ctx.quadraticCurveTo(0, 15, 15, 9);
          ctx.quadraticCurveTo(10, -3, 8, -18);
        });
        for (const x of [-7, 7])
          line(
            [
              [x, -13],
              [x * 1.4, 8],
            ],
            '#95acbf',
            1,
          );
        mageHead();
        acceptedStaff();
        grip(17, -2);
        poly(
          [
            [0, -16],
            [3, -12],
            [0, -8],
            [-3, -12],
          ],
          '#c3bd83',
        );
      } else if (ranger) {
        shaped('#55764f', () => {
          ctx.moveTo(-10, -27);
          ctx.quadraticCurveTo(-14, -43, 0, -45);
          ctx.quadraticCurveTo(13, -43, 11, -27);
          ctx.lineTo(7, -31);
          ctx.quadraticCurveTo(0, -39, -7, -32);
        });
        face(0, -29, skin, 1, false, 'stern');
        coiffure('short', '#c2a05c');
        if (role === 'ranger') beard('goatee');
        line(
          [
            [-8, -18],
            [9, -4],
          ],
          '#b59c6f',
          3,
        );
        bow(17, -7);
        grip(16, -5);
        grip(-15, -1);
        if (role === 'ranger') {
          softPoly(
            [
              [-12, -20],
              [-17, -12],
              [-5, -10],
              [0, -16],
              [9, -11],
              [12, -17],
            ],
            '#6f8c61',
            2,
          );
          oval(-6, -13, 2, 2, gold);
        }
      } else if (worker) {
        shaped('#bea56e', () => {
          ctx.moveTo(-10, -34);
          ctx.quadraticCurveTo(-8, -43, 2, -42);
          ctx.quadraticCurveTo(9, -42, 11, -34);
          ctx.quadraticCurveTo(0, -31, -10, -34);
        });
        softPoly(
          [
            [-6, -15],
            [6, -15],
            [6, -5],
            [10, 5],
            [-10, 5],
            [-6, -5],
          ],
          '#79604a',
          2,
        );
        softRect(-4, -4, 8, 6, '#9b7d57', 1);
        line(
          [
            [17, -26],
            [11, 14],
          ],
          '#ad8c60',
          3,
        );
        softPoly(
          [
            [9, -30],
            [24, -28],
            [25, -24],
            [11, -25],
          ],
          steel,
          1,
        );
        grip(14, -3);
      } else {
        const plate = paladin ? '#aebfc0' : '#98aeb2';
        softPoly(
          [
            [-9, -19],
            [0, -22],
            [9, -19],
            [8, -3],
            [0, 0],
            [-8, -3],
          ],
          plate,
          2.5,
        );
        line(
          [
            [0, -18],
            [0, -3],
          ],
          '#d2d9cd',
          1.2,
        );
        for (const side of [-1, 1]) {
          softPoly(
            [
              [side * 8, -18],
              [side * 14, -21],
              [side * 19, -16],
              [side * 16, -10],
              [side * 10, -11],
            ],
            plate,
            2.8,
          );
          line(
            [
              [side * 11, -17],
              [side * 16, -16],
            ],
            '#d8dfcf',
            1,
          );
        }
        plateHelmet(paladin);
        shield(-19, -1, paladin ? '#497694' : '#6a8178');
        sword(18, -7);
        grip(20, 2, plate);
        line(
          [
            [-18, 0],
            [-15, 2],
          ],
          '#c8c8ae',
          1,
        );
      }
      if (paladin) {
        line(
          [
            [0, -16],
            [0, -5],
          ],
          '#dfc67f',
          2,
        );
        line(
          [
            [-4, -12],
            [4, -12],
          ],
          '#dfc67f',
          2,
        );
      }
      if (mage)
        shaped(
          '#dfcb8e',
          () => {
            ctx.moveTo(-2, -49);
            ctx.quadraticCurveTo(-7, -42, 0, -42);
            ctx.quadraticCurveTo(4, -42, 4, -45);
            ctx.quadraticCurveTo(-2, -42, -2, -49);
          },
          0.4,
        );
      if (role === 'ranger') {
        craftAt(-10, -8, 0.45, () => bottle(0, 0, '#81afa2'));
        line(
          [
            [-11, -17],
            [-10, -12],
          ],
          '#c8ad76',
          1,
        );
      }
    }

    // Ground at +15. The scout and archer share field kit, never a hero or enemy body.
    function fieldFigure(role) {
      const guard = role === 'soldier',
        goblin = role === 'goblin-archer';
      const leather = '#755039',
        brass = '#d7ae63',
        shadow = '#42382e',
        light = '#f4d798',
        metal = '#93adb4',
        shine = '#cfdfdb',
        dark = '#49616b',
        green = goblin ? '#698651' : '#486958',
        flesh = goblin ? '#acb974' : '#dbac82';
      // Each segment is a line endpoint or a quadratic control point and endpoint.
      function panel(color, x, y, ...segments) {
        shaped(
          color,
          () => {
            ctx.moveTo(x, y);
            for (const s of segments)
              if (s.length === 2) ctx.lineTo(...s);
              else ctx.quadraticCurveTo(...s);
          },
          1.05,
        );
      }
      function seam(c, w, ...points) {
        line(points, c, w);
      }
      function rivet(x, y, r = 1.3) {
        oval(x, y, r, r, brass);
        fillOval(x - 0.25, y - 0.36, r * 0.48, r * 0.38, light);
      }
      function glove(x, y, c) {
        softRect(x - 2.8, y - 2.7, 5.6, 5.7, c, 2);
        seam(shadow, 0.68, [x - 0.9, y + 0.55], [x + 2.1, y + 0.55]);
        seam(c, 1.7, [x - 2, y - 1.3], [x - 0.5, y - 0.4]);
        seam(guard ? shine : '#d3a36a', 0.7, [x - 1.7, y - 1.6], [x + 0.98, y - 1.6]);
      }
      if (goblin) {
        ctx.translate(0, 1.5);
        ctx.scale(0.94, 0.9);
      }
      if (!guard) {
        panel(
          goblin ? '#38533d' : '#354f44',
          -9,
          -22,
          [-14, -17, -16, -3],
          [-17, 10],
          [-11, 8, -7, 11],
          [3, 7],
          [14, 11],
          [12, -14],
          [8, -22],
        );
        fillPoly(
          [
            [-11, -14],
            [-14, 7],
            [-7, 2],
          ],
          green,
        );
      }
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d, 1);
        panel('#514637', 1, -1, [8, -3], [8.6, 10], [3, 10]);
        panel(guard ? dark : leather, 2.5, 5, [9, 4], [9, 10], [13, 11, 12, 14], [3, 14], [3, 10]);
        seam(ink, 1.4, [3, 14], [12, 14]);
        seam(guard ? shine : '#b48455', 1, [4, 6], [8.5, 5.5]);
        seam(guard ? metal : '#a67548', 1.3, [5, 8], [5, 10], [8, 11]);
        ctx.restore();
      }
      panel(
        guard ? '#38586a' : green,
        -8,
        -19,
        [0, -23],
        [9, -19],
        [8, -7],
        [10, 2],
        [2, 4],
        [0, 1],
        [-2, 4],
        [-10, 2],
        [-8, -6],
      );
      seam(guard ? brass : '#abb980', 1, [-9, 1], [-3, 2.5], [0, -1], [3, 2.5], [9, 1]);
      softRect(-9, -5, 18, 4, leather, 1);
      softRect(-2.5, -5, 5, 4, brass, 0.7);
      fillPoly(
        [
          [-1, -4],
          [1, -4],
          [1, -2],
          [-1, -2],
        ],
        shadow,
      );
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d, 1);
        panel(guard ? dark : green, 8, -18, [14, -19, 15, -11], [16, -6], [11, -4], [9, -10]);
        panel(guard ? metal : leather, 10, -10, [15, -12], [18, -6], [13, -3]);
        seam(guard ? shine : '#c59765', 1, [12, -9], [15, -10]);
        ctx.restore();
      }
      if (guard) {
        panel(metal, -10, -18, [-6, -21], [6, -21], [10, -18], [8, -8], [0, -5], [-8, -8]);
        fillPoly(
          [
            [0, -17],
            [9, -18],
            [7, -9],
            [0, -6],
          ],
          '#69868f',
        );
        seam(shine, 1.2, [-8, -16], [0, -13], [8, -16]);
        seam(shine, 1, [0, -13], [0, -7]);
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.scale(s, 1);
          panel(metal, 7, -18, [12, -24, 17, -16], [18, -13], [10, -12]);
          seam(shine, 1.3, [10, -18], [13, -18.8], [15, -17]);
          seam(dark, 1, [10, -14], [17, -15]);
          ctx.restore();
        }
        // Narrow visor between a domed kettle helm and an articulated bevor.
        panel(dark, -9, -29, [-8, -21], [0, -18], [8, -21], [9, -30]);
        panel(metal, -10, -31, [-9, -41, 0, -41], [9, -41, 10, -31], [11, -28], [-11, -28]);
        fillPoly(
          [
            [2, -40],
            [6, -38],
            [9, -30],
            [2, -30],
          ],
          '#6d8b94',
        );
        seam(shine, 1.3, [-7, -33], [-5, -36], [-3, -37]);
        seam(brass, 1.8, [0, -41], [0, -30]);
        softRect(-11, -31, 22, 3, dark, 1);
        seam(shine, 0.9, [-9, -30], [9, -30]);
        rivet(0, -29.5, 1.35);
        softRect(-7.8, -27.7, 15.6, 4, '#152129', 1);
        seam(metal, 0.8, [-7, -26.8], [0, -25.5], [7, -26.8]);
        panel(metal, -8, -25, [0, -23], [8, -25], [7, -19], [0, -16], [-7, -19]);
        fillPoly(
          [
            [0, -22.5],
            [7.5, -24],
            [6.5, -19.5],
            [0, -17],
          ],
          '#68838d',
        );
        seam(shine, 1, [0, -23], [0, -17.5]);
        for (const x of [-5, -3, 3, 5]) seam(ink, 0.85, [x, -22], [x, -20]);
        panel('#425e68', -24, -10, [-16, -13], [-7, -10], [-8, 4], [-10, 9, -16, 12], [-22, 9, -23, 4]);
        seam(brass, 1.4, [-22, -8], [-16, -11], [-9, -8], [-10, 4], [-16, 10], [-21, 4], [-22, -8]);
        fillPoly(
          [
            [-16, -8],
            [-12, -1],
            [-16, 6],
            [-20, -1],
          ],
          '#d8c07d',
        );
        rivet(-16, -1, 1.7);
        ctx.save();
        ctx.translate(16, -5);
        ctx.rotate(0.15);
        panel(steel, -2, -6, [-1.65, -21], [0, -27], [1.65, -21], [2, -6]);
        seam(shine, 1.25, [0, -23], [0, -7]);
        softRect(-1.4, -6, 2.8, 12, leather);
        softRect(-5, -6.5, 10, 2.5, brass, 1);
        rivet(0, 5, 1.5);
        glove(0, 0, metal);
        ctx.restore();
        return;
      }
      if (goblin) {
        for (const x of [-20, -17, -14]) {
          const y = x === -17 ? -39 : -33;
          seam('#e3c183', 1.15, [x, y], [x + 3, -15]);
          softPoly(
            [
              [x - 2, y - 3],
              [x + 1, y - 2],
              [x + 2, y + 3],
              [x - 1, y + 2],
            ],
            '#e0d1a1',
            0.6,
          );
        }
        panel(leather, -20, -22, [-12, -23], [-10, -8], [-17, -6]);
        seam(brass, 1.8, [-19, -20], [-13, -21]);
      }
      seam(ink, 4.5, [-8, -18], [7, -6]);
      seam(leather, 3, [-8, -18], [7, -6]);
      seam('#c99862', 0.8, [-7, -18], [7, -7]);
      rivet(1, -11, 1.4);
      if (!goblin) {
        softRect(8, -7, 5, 12, '#d0b587', 2);
        seam(leather, 2, [8, -2], [13, -2]);
      }
      softRect(-15, -6, 8, 8, leather, 2);
      panel('#a2774b', -15, -6, [-7, -6], [-8, -3], [-11, -2], [-15, -3]);
      rivet(-11, -3, 0.82);
      if (!goblin) {
        panel(
          '#30483d',
          -11,
          -23,
          [-13, -35, -5, -41],
          [3, -44, 8, -38],
          [13, -32, 10, -23],
          [7, -18],
          [-7, -18],
        );
      } else {
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.scale(s, 1);
          panel(flesh, 6, -32, [11, -32, 18, -36], [16, -26, 7, -25]);
          fillPoly(
            [
              [9, -30],
              [15.5, -33.3],
              [12, -28],
              [9, -27],
            ],
            '#957453',
          );
          ctx.restore();
        }
        rivet(-12, -26.5, 1.3);
      }
      panel(
        flesh,
        -8,
        -31,
        [-7, -38, 1, -37],
        [9, -36, 8, -29],
        [8, -23, 3, -20],
        [0, -19, -4, -21],
        [-8, -24, -8, -31],
      );
      fillPoly(
        [
          [-7.4, -32],
          [-4, -31],
          [-5, -25],
          [-2, -21],
          [-6, -24],
        ],
        goblin ? '#87965a' : '#bd835c',
      );
      for (const s of [-1, 1]) {
        const x = 3.7 * s + 0.5;
        seam('#43372b', 1.15, [x - s * 1.55, -30.1], [x + s * 1.5, -30.9]);
        fillOval(x, -28.2, 1.18, 1.53, ink);
        fillOval(x + 0.3, -28.65, 0.36, 0.4, bone);
      }
      seam(goblin ? '#687040' : '#9d664b', 0.8, [0.5, -28], [1.6, -26], [0.5, -25.8]);
      seam('#593c30', 0.9, [-1.8, -23.8], [1, -23.5], [3.7, -24.4]);
      if (goblin) {
        fillPoly(
          [
            [1.7, -23.8],
            [3, -24],
            [2.6, -22.4],
          ],
          bone,
        );
        panel(
          '#497449',
          -10,
          -33,
          [-9, -40, -3, -41],
          [3, -43, 13, -37],
          [8, -36],
          [9, -32],
          [0, -35, -10, -33],
        );
        seam('#d2b873', 1.3, [-9, -35], [0, -36], [8, -34]);
        panel('#ce8753', -7, -36, [-13, -39, -13, -45], [-7, -44, -7, -36]);
        rivet(-7, -36);
      } else {
        panel(
          '#53765b',
          -10,
          -27,
          [-11, -39, -2, -42],
          [7, -42, 10, -32],
          [10, -27],
          [6, -34, 0, -35],
          [-7, -34, -10, -27],
        );
        seam('#94a677', 1, [-8, -33], [-4, -36], [0, -37], [5, -35]);
        panel('#7c5136', -8, -30, [-7, -34, 1, -34], [-2, -31], [-6, -29], [-7, -25]);
        seam('#925e40', 1.1, [-3, -22.7], [0, -21.5], [3, -22]);
      }
      panel(green, -13, -19, [-8, -23], [-1, -19, 8, -22], [13, -17], [7, -15], [2, -12], [-6, -16]);
      seam('#aab883', 1, [-8, -20], [-1, -17], [6, -19]);
      rivet(7, -18, 2);
      glove(-14, -6, leather);
      if (goblin) {
        seam('#e3d7a5', 0.83, [13, -24], [14, 11]);
        const arc = () => {
          ctx.beginPath();
          ctx.moveTo(13, -24);
          ctx.quadraticCurveTo(15, -23, 17, -20);
          ctx.quadraticCurveTo(24, -8, 16, 7);
          ctx.quadraticCurveTo(15, 9, 14, 11);
          ctx.stroke();
        };
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3.7;
        arc();
        ctx.strokeStyle = '#bf8851';
        ctx.lineWidth = 2;
        arc();
        seam(brass, 1.7, [15, -22], [17, -20]);
        seam(brass, 1.7, [16, 7], [14, 9]);
        softRect(17, -11, 3.5, 10, leather, 1);
        glove(17.8, -6, leather);
      } else {
        panel('#986942', 17, 14, [16, -16], [15, -30], [18, -34], [20, -32], [18, -28], [19, 14]);
        seam('#dcb37a', 0.9, [17, -28], [18, -31]);
        seam(brass, 2.5, [16.6, -24], [17.1, -21]);
        softRect(16, -11, 3, 10, shadow, 1);
        glove(16.5, -6, leather);
        softRect(16, 11, 3.4, 4, dark, 1);
      }
    }
    function goblinArcher() {
      fieldFigure('goblin-archer');
    }

    // Rogue first-play procedural art: one static presentation shared by the
    // Canvas renderer and Pixi's procedural fallback, never game/save state.
    function rogueBellStaff(crowned = false) {
      const brass = crowned ? '#e0be77' : '#d6b16b';
      // One suspended spherical jingle bell, at the original weapon anchor.
      line(
        [
          [17, 13],
          [17, -44],
        ],
        '#49362e',
        4.6,
      );
      line(
        [
          [17.7, 12],
          [17.7, -43],
        ],
        '#a57a4d',
        1.35,
      );
      shaped(brass, () => {
        ctx.moveTo(14.7, -43);
        ctx.bezierCurveTo(13.5, -53, 23.7, -55, 29, -49);
        ctx.lineTo(27.8, -46);
        ctx.bezierCurveTo(24, -51, 19, -49, 19.3, -43);
      }, 1);
      line(
        [
          [16.5, -45],
          [18, -49],
          [23, -50.7],
          [26.3, -48.8],
        ],
        '#f5d895',
        0.9,
      );
      oval(28, -47, 2.4, 2.1, '#a67a46');
      line(
        [
          [28, -46],
          [28, -43],
        ],
        '#e8cd8a',
        1.7,
      );
      oval(28, -35, 8, 8, brass);
      ctx.save();
      ctx.fillStyle = '#b38245';
      ctx.beginPath();
      ctx.moveTo(30, -42);
      ctx.bezierCurveTo(37, -38, 36.6, -30, 30, -27.5);
      ctx.quadraticCurveTo(23, -27, 21.5, -32);
      ctx.quadraticCurveTo(32, -29, 31, -36);
      ctx.quadraticCurveTo(32, -40, 30, -42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      fillOval(25, -38, 2.8, 3.1, '#f6df9f', 0.82);
      line(
        [
          [22.5, -33.5],
          [33.5, -33.5],
        ],
        '#624734',
        1.8,
      );
      oval(28, -29.5, 1.7, 1.5, '#49362e');
      line(
        [
          [25.5, -32],
          [28, -30],
          [30.5, -32],
        ],
        '#b37d3d',
        0.85,
      );
      for (const y of [-43, -10, 10])
        softRect(14.4, y, 5.2, 2.6, brass, 0.65);
      softRect(14.7, -6, 4.6, 10, crowned ? '#6e405b' : '#614163', 1);
      for (const y of [-3, 1])
        line(
          [
            [15, y],
            [19, y - 1],
          ],
          brass,
          0.9,
        );
    }

    function rogueHero(crowned = false) {
      const complexion = '#986548',
        darkHair = '#1b1723',
        goldTrim = crowned ? '#e0be77' : '#d6b16b',
        plum = '#614163',
        violet = '#382b4e',
        copper = '#ba6e42';
      // Owner-approved December silhouette. Same static foot/weapon anchors,
      // no shared humanoid repaint, raster substitution or animation state.
      shaped(crowned ? '#2b2039' : violet, () => {
        ctx.moveTo(-9, -21);
        ctx.quadraticCurveTo(-15, -17, -16, -5);
        ctx.lineTo(-20, 10);
        ctx.quadraticCurveTo(-10, 15, 0, 10);
        ctx.quadraticCurveTo(11, 16, 18, 10);
        ctx.lineTo(11, -19);
        ctx.quadraticCurveTo(0, -22, -9, -21);
      });
      shaped(crowned ? '#7d3345' : '#57345f', () => {
        ctx.moveTo(-12, -15);
        ctx.quadraticCurveTo(-15, -3, -18, 9);
        ctx.lineTo(-12, 11);
        ctx.quadraticCurveTo(-7, -4, -7, -18);
      }, 0.7);
      if (crowned) {
        shaped('#7d3345', () => {
          ctx.moveTo(8, -18);
          ctx.quadraticCurveTo(12, -5, 16, 10);
          ctx.lineTo(10, 12);
          ctx.quadraticCurveTo(5, -3, 3, -17);
        }, 0.7);
        line(
          [
            [-12, -15],
            [-15, -3],
            [-18, 9],
            [-12, 11],
          ],
          goldTrim,
          1.1,
        );
        line(
          [
            [8, -18],
            [12, -5],
            [16, 10],
            [10, 12],
          ],
          goldTrim,
          1.1,
        );
      }
      // Two boots, not trouser-shaped lower panels.
      for (const side of [-1, 1]) {
        shaped('#49362e', () => {
          ctx.moveTo(side * 3, 7);
          ctx.lineTo(side * 9, 7);
          ctx.lineTo(side * 9, 12);
          ctx.quadraticCurveTo(side * 12, 14, side * 10, 15.4);
          ctx.quadraticCurveTo(side * 6, 16, side * 2.6, 15);
          ctx.lineTo(side * 3, 11);
        }, 0.9);
        line(
          [
            [side * 3.6, 11.8],
            [side * 8.6, 11.8],
          ],
          goldTrim,
          1.3,
        );
        fillOval(side * 7, 14, 2.4, 0.9, '#9b6748', 0.6);
      }
      // Rounded lobes of long uncovered wavy hair, with interior wave accents.
      shaped(darkHair, () => {
        ctx.moveTo(-9, -37);
        ctx.bezierCurveTo(-17, -38, -21, -29, -16, -23);
        ctx.bezierCurveTo(-23, -18, -21, -12, -17, -9);
        ctx.bezierCurveTo(-22, -4, -18, 3, -12, 4);
        ctx.quadraticCurveTo(-7, -4, -7, -21);
        ctx.lineTo(8, -37);
        ctx.bezierCurveTo(17, -38, 19, -28, 15, -22);
        ctx.bezierCurveTo(21, -17, 19, -11, 15, -8);
        ctx.bezierCurveTo(20, -3, 15, 3, 11, 3);
        ctx.quadraticCurveTo(8, -8, 8, -22);
      });
      shaped('#36253e', () => {
        ctx.moveTo(-13, -34);
        ctx.bezierCurveTo(-20, -30, -17, -25, -13, -23);
        ctx.bezierCurveTo(-21, -18, -18, -13, -14, -10);
        ctx.quadraticCurveTo(-19, -4, -14, 0);
        ctx.quadraticCurveTo(-16, -6, -11, -10);
        ctx.quadraticCurveTo(-18, -17, -10, -23);
        ctx.quadraticCurveTo(-17, -29, -13, -34);
      }, 0.35);
      shaped('#36253e', () => {
        ctx.moveTo(12, -34);
        ctx.quadraticCurveTo(18, -29, 12, -23);
        ctx.quadraticCurveTo(20, -17, 13, -10);
        ctx.quadraticCurveTo(17, -4, 12, 0);
        ctx.quadraticCurveTo(14, -6, 9, -10);
        ctx.quadraticCurveTo(17, -17, 9, -23);
        ctx.quadraticCurveTo(15, -29, 12, -34);
      }, 0.35);
      // Fitted top and a single continuous pleated skirt with curved layers.
      shaped(plum, () => {
        ctx.moveTo(-8, -21);
        ctx.quadraticCurveTo(0, -24, 8, -21);
        ctx.quadraticCurveTo(12, -16, 8, -5);
        ctx.quadraticCurveTo(0, -2, -8, -5);
        ctx.quadraticCurveTo(-12, -15, -8, -21);
      });
      shaped('#8d577f', () => {
        ctx.moveTo(-8, -6);
        ctx.lineTo(8, -6);
        ctx.quadraticCurveTo(10, 2, 13, 8);
        ctx.quadraticCurveTo(0, 12, -13, 8);
        ctx.quadraticCurveTo(-10, 2, -8, -6);
      });
      for (const x of [-8, -4, 0, 4, 8])
        line(
          [
            [x * 0.7, 3],
            [x, 9],
          ],
          '#52304e',
          0.65,
        );
      shaped('#ae7da3', () => {
        ctx.moveTo(-13, 7.8);
        ctx.quadraticCurveTo(0, 11, 13, 7.8);
        for (let x = 13; x > -13; x -= 4) {
          ctx.quadraticCurveTo(x - 1.5, 12.1, Math.max(-13, x - 4), 9.8);
        }
        ctx.lineTo(-13, 7.8);
      }, 0.65);
      for (const x of [-10, -6, -2, 2, 6, 10])
        fillOval(x, 9.8 - Math.abs(x) * 0.09, 0.65, 0.8, goldTrim);
      // Three curved skirt layers, with matching continuous gold hems.
      const hem = (trace) => {
        ctx.strokeStyle = goldTrim;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        trace();
        ctx.stroke();
      };
      shaped('#4e315c', () => {
        ctx.moveTo(-8, -6);
        ctx.lineTo(8, -6);
        ctx.quadraticCurveTo(9, 1, 12.5, 6);
        ctx.quadraticCurveTo(6, 9, 0, 5);
        ctx.quadraticCurveTo(-6, 9, -12.5, 6);
        ctx.quadraticCurveTo(-9, 1, -8, -6);
      }, 0.8);
      hem(() => {
        ctx.moveTo(-12, 6);
        ctx.quadraticCurveTo(-6, 8.5, 0, 4.8);
        ctx.quadraticCurveTo(6, 8.5, 12, 6);
      });
      shaped('#58376a', () => {
        ctx.moveTo(-3.8, -6);
        ctx.lineTo(3.8, -6);
        ctx.quadraticCurveTo(3, 1, 7, 4.5);
        ctx.quadraticCurveTo(4, 8, 0, 8.8);
        ctx.quadraticCurveTo(-4, 8, -7, 4.5);
        ctx.quadraticCurveTo(-3, 1, -3.8, -6);
      }, 0.8);
      hem(() => {
        ctx.moveTo(-6.7, 4.5);
        ctx.quadraticCurveTo(-4, 7.5, 0, 8.2);
        ctx.quadraticCurveTo(4, 7.5, 6.7, 4.5);
      });
      shaped(violet, () => {
        ctx.moveTo(-8, -6);
        ctx.lineTo(0, -6);
        ctx.quadraticCurveTo(-1.5, 0, -5, 3);
        ctx.quadraticCurveTo(-8.5, 5.5, -12.5, 4.5);
        ctx.quadraticCurveTo(-10, 0, -8, -6);
      }, 0.8);
      shaped(plum, () => {
        ctx.moveTo(8, -6);
        ctx.lineTo(0, -6);
        ctx.quadraticCurveTo(1.5, 0, 5, 3);
        ctx.quadraticCurveTo(8.5, 5.5, 12.5, 4.5);
        ctx.quadraticCurveTo(10, 0, 8, -6);
      }, 0.8);
      hem(() => {
        ctx.moveTo(-12, 4.2);
        ctx.quadraticCurveTo(-7, 5.5, -3.5, 1.5);
        ctx.quadraticCurveTo(-1.4, -1, -0.4, -4.7);
      });
      hem(() => {
        ctx.moveTo(12, 4.2);
        ctx.quadraticCurveTo(7, 5.5, 3.5, 1.5);
        ctx.quadraticCurveTo(1.4, -1, 0.4, -4.7);
      });
      // Right hand hangs below its sleeve; left hand remains on the staff.
      shaped(plum, () => {
        ctx.moveTo(-8, -19);
        ctx.quadraticCurveTo(-14, -20, -15, -12);
        ctx.lineTo(-15.5, -1);
        ctx.lineTo(-10.5, 0);
        ctx.lineTo(-10, -10);
        ctx.lineTo(-6, -15);
      }, 0.9);
      shaped(plum, () => {
        ctx.moveTo(8, -19);
        ctx.quadraticCurveTo(13, -18, 13.5, -10);
        ctx.lineTo(18, -3);
        ctx.lineTo(14, 1);
        ctx.lineTo(9.5, -8);
        ctx.lineTo(6, -15);
      }, 0.9);
      for (const y of [-8, -3])
        line(
          [
            [-15.1, y],
            [-10.8, y + 0.4],
          ],
          goldTrim,
          1.2,
        );
      line(
        [
          [13.2, -3.5],
          [16.4, -5],
        ],
        goldTrim,
        1.1,
      );
      // Copper sari-style drape crosses the torso and falls into a curved hem.
      shaped(copper, () => {
        ctx.moveTo(-10, -20);
        ctx.quadraticCurveTo(-7, -24, -3, -20);
        ctx.quadraticCurveTo(2, -13, 5, -5);
        ctx.quadraticCurveTo(8, 1, 12, 5);
        ctx.quadraticCurveTo(8, 7, 4, 3);
        ctx.quadraticCurveTo(-1, -6, -6, -15);
        ctx.quadraticCurveTo(-9, -19, -10, -20);
      }, 0.8);
      line(
        [
          [-9, -20],
          [-5.5, -16],
          [0, -7],
          [5, 2],
          [9.5, 5],
        ],
        goldTrim,
        1.2,
      );
      softRect(-9.8, -6.5, 19.6, 3.8, crowned ? '#7d3345' : '#773b51', 0.9);
      oval(0.5, -4.5, 2.2, 2.1, goldTrim);
      fillOval(0, -5.1, 0.8, 0.9, '#f5d895', 0.7);
      oval(0, -21, 3.6, 4.2, complexion);
      if (crowned) {
        shaped('#50304d', () => {
          ctx.moveTo(-11, -21);
          ctx.quadraticCurveTo(0, -26, 11, -21);
          ctx.lineTo(12, -15);
          ctx.quadraticCurveTo(0, -20, -12, -15);
        }, 0.85);
        line(
          [
            [-11, -20],
            [-6, -18],
            [0, -18],
            [6, -18],
            [11, -20],
          ],
          goldTrim,
          1.2,
        );
        oval(-5.8, -18.6, 1.8, 1.8, goldTrim);
        oval(5.8, -18.6, 1.8, 1.8, goldTrim);
      }
      // One face, with open expressive eyes and a curved confident smile.
      oval(0, -29, 8.3, 9.1, complexion);
      fillOval(-3, -32, 4, 4.4, '#d6a17b', 0.24);
      for (const side of [-1, 1]) {
        line(
          [
            [side * 2, -32.6],
            [side * 5, -34],
          ],
          '#33232a',
          1.15,
        );
        oval(side * 3.2, -29.8, 1.05, 1.3, '#293a35');
        line(
          [
            [side * 1.9, -30.9],
            [side * 5.1, -31.2],
          ],
          '#33232a',
          0.85,
        );
        fillOval(side * 3.2 - 0.2, -30.2, 0.3, 0.4, '#efd3a6');
      }
      line(
        [
          [0, -29],
          [-0.8, -26.7],
          [0.8, -26.7],
        ],
        '#81533d',
        0.65,
      );
      expressionLips(0, -29.8, false, true, '#753d47');
      shaped(darkHair, () => {
        ctx.moveTo(-8, -33);
        ctx.bezierCurveTo(-13, -40, -7, -44, 2, -42);
        ctx.quadraticCurveTo(11, -43, 11, -35);
        ctx.quadraticCurveTo(8, -28, 7, -24);
        ctx.quadraticCurveTo(9, -33, 3, -35);
        ctx.quadraticCurveTo(0, -38, -2, -35);
        ctx.quadraticCurveTo(-5, -31, -9, -31);
        ctx.quadraticCurveTo(-11, -27, -8, -23);
      }, 0.7);
      shaped('#36253e', () => {
        ctx.moveTo(-9, -35);
        ctx.quadraticCurveTo(-5, -42, 4, -39);
        ctx.quadraticCurveTo(0, -36, -3, -33);
        ctx.quadraticCurveTo(-7, -30, -9, -29);
        ctx.quadraticCurveTo(-7, -34, -9, -35);
      }, 0.35);
      line(
        [
          [-7, -39],
          [0, -41],
          [7, -39],
        ],
        goldTrim,
        1.4,
      );
      for (const side of [-1, 1]) {
        oval(side * 8.5, -24.3, 1.3, 2.1, goldTrim);
        fillOval(side * 8.5 - 0.3, -25, 0.4, 0.6, '#f5d895');
      }
      if (crowned) {
        // Compact five-point royal circlet, gem and gold rim.
        softPoly(
          [
            [-9.5, -39],
            [-12, -47],
            [-6, -44],
            [-4, -50],
            [0, -45],
            [3, -55],
            [7, -45],
            [12, -48],
            [10, -39],
          ],
          '#302735',
          0.6,
        );
        poly(
          [
            [0, -44],
            [3, -52],
            [6, -44],
            [3, -41],
          ],
          '#56334f',
        );
        line(
          [
            [-10, -40],
            [0, -39],
            [10, -40],
          ],
          goldTrim,
          1.7,
        );
        poly(
          [
            [-2.3, -44],
            [0, -48],
            [2.3, -44],
            [0, -41],
          ],
          '#ad79c6',
        );
        fillOval(0, -44.5, 0.8, 1.2, '#f4d9eb');
      }
      grip(-13.1, 1.5, complexion, -0.14);
      rogueBellStaff(crowned);
      grip(16.8, -1, complexion);
    }

    function rangerHero(crowned = false) {
      const ink='#25312d';
      ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
      const shaped=(color, trace, width=.88)=>{ctx.fillStyle=color;ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();trace();ctx.closePath();ctx.fill();if(width)ctx.stroke();};
      const line=(v,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();v.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();};
      const curve=(c,w,trace)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();trace();ctx.stroke();};
      const oval=(x,y,rx,ry,c,w=.8)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(w){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke();}};
      const poly=(v,c,w=.8)=>shaped(c,()=>v.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)),w);
      const leather='#795337', hide='#ae8354', lightHide='#d0a16c', green='#526747', deep=(crowned ? '#49364f' : '#354938'), skin='#dfb18b', blond='#c9a05c';
      // Long split coat, shaded fabric panels; keep the original foot anchor.
      shaped('#354938',()=>{ctx.moveTo(-10,-22);ctx.quadraticCurveTo(-16,-15,-16,-3);ctx.lineTo(-19,10);ctx.quadraticCurveTo(-13,13,-5,11);ctx.lineTo(0,7);ctx.lineTo(5,11);ctx.quadraticCurveTo(12,13,17,9);ctx.lineTo(12,-20);});
      shaped((crowned ? '#65476b' : '#485d43'),()=>{ctx.moveTo(-12,-17);ctx.quadraticCurveTo(-12,0,-17,10);ctx.lineTo(-11,11);ctx.quadraticCurveTo(-7,1,-6,-17);},0);
      shaped((crowned ? '#30263b' : '#26392e'),()=>{ctx.moveTo(9,-17);ctx.quadraticCurveTo(9,0,15,9);ctx.lineTo(10,10.6);ctx.lineTo(5,-15);},0);
      curve((crowned ? '#d0ae70' : '#81916a'),.55,()=>{ctx.moveTo(-15,-2);ctx.quadraticCurveTo(-16,5,-17.5,9.5);ctx.quadraticCurveTo(-13,11,-9,10.4);});
      // Quiver: leather body, back rim, shafts seated inside opening, foreground lip.
      ctx.save();ctx.translate(-16,-26);ctx.rotate(-.22);
      shaped('#735039',()=>{ctx.moveTo(-4.7,0);ctx.lineTo(-3.7,21);ctx.quadraticCurveTo(0,24,4,21);ctx.lineTo(4.7,0);});
      shaped('#946c49',()=>{ctx.moveTo(-3.7,2);ctx.lineTo(-1.7,2);ctx.lineTo(-1.1,22);ctx.lineTo(-2.8,21);},0);
      oval(0,0,4.7,1.85,'#362b24',.7);
      // Each shaft is deliberately rooted in the mouth. Narrow swept vanes, staggered heights.
      for(const [base,top,angle] of [[-2.65,-12.2,-.10],[0,-16,.02],[2.65,-10.5,.10]]){
        ctx.save();ctx.translate(base,.8);ctx.rotate(angle);
        line([[0,0],[0,top]],'#64492e',.95);line([[.15,-.1],[.15,top+.5]],'#c6a471',.36);
        for(const side of [-1,1]){
          shaped(side<0?'#e5d9b9':'#bdb092',()=>{ctx.moveTo(0,top+1.4);ctx.quadraticCurveTo(side*1.25,top+2.4,side*1.45,top+4.3);ctx.quadraticCurveTo(side*1.65,top+6.3,side*.95,top+7.2);ctx.lineTo(0,top+8.7);},.28);
          for(const dy of [3.5,5,6.5])line([[0,top+dy+1],[side*1.18,top+dy]],'#8b7b61',.22);
        }
        line([[0,top+.5],[0,top+9]],'#80684b',.4);line([[-.4,top+.15],[.4,top+.15]],'#e4c793',.42);
        ctx.restore();
      }
      // The foreground collar masks the shaft ends; they visibly enter the dark opening.
      shaped('#9d7650',()=>{ctx.moveTo(-4.7,0);ctx.quadraticCurveTo(0,2.1,4.7,0);ctx.lineTo(4.35,3.1);ctx.quadraticCurveTo(0,5,-4.35,3.1);},.65);
      curve('#c8a477',.55,()=>{ctx.moveTo(-4.1,1.5);ctx.quadraticCurveTo(0,3.5,4.1,1.5);});
      curve('#4d382d',.7,()=>{ctx.moveTo(-3.6,16);ctx.quadraticCurveTo(0,17,3.5,16);});ctx.restore();
      // Buckskin leggings with separate leather boot shafts, rounded toe and sole.
      for(const t of [-1,1]){
        shaped('#a58156',()=>{ctx.moveTo(t*1,0);ctx.lineTo(t*9,0);ctx.quadraticCurveTo(t*10,5,t*8.7,10);ctx.lineTo(t*3,10);ctx.lineTo(t*2,5);});
        shaped('#c09a6b',()=>{ctx.moveTo(t*3,2);ctx.lineTo(t*6.5,2);ctx.lineTo(t*7.4,7);ctx.lineTo(t*3.6,7);},0);
        line([[t*7.8,3],[t*8.1,7]],'#795b3e',.55);
        shaped('#634936',()=>{ctx.moveTo(t*3,7);ctx.lineTo(t*9,7);ctx.lineTo(t*8.7,12);ctx.quadraticCurveTo(t*11.2,12.5,t*11,14.3);ctx.quadraticCurveTo(t*10.5,15.6,t*7,15.6);ctx.lineTo(t*2.8,15);ctx.lineTo(t*3,10);});
        shaped('#8b6749',()=>{ctx.moveTo(t*3.5,7.4);ctx.lineTo(t*8.5,7.4);ctx.lineTo(t*8.2,9.7);ctx.lineTo(t*3.5,9.5);},.5);
        curve('#aa8057',.65,()=>{ctx.moveTo(t*4.2,12.8);ctx.quadraticCurveTo(t*7.5,11.7,t*10,13.2);});
        curve('#352f29',.8,()=>{ctx.moveTo(t*3,14.5);ctx.quadraticCurveTo(t*7,15.2,t*10.7,14.6);});
        line([[t*5,10.1],[t*6.8,11.8]],'#be9b70',.45);
      }
      // Continuous buckskin vest over a linen shirt, framed by a split green hunting coat.
      shaped('#526747',()=>{ctx.moveTo(-8,-21);ctx.quadraticCurveTo(0,-24,8,-21);ctx.quadraticCurveTo(12,-16,10,-6);ctx.lineTo(12,6);ctx.quadraticCurveTo(6,8.6,0,4);ctx.quadraticCurveTo(-6,8.6,-12,6);ctx.lineTo(-10,-6);ctx.quadraticCurveTo(-12,-16,-8,-21);});
      shaped('#657b50',()=>{ctx.moveTo(-8,-17);ctx.lineTo(-5,-17);ctx.lineTo(-5,-6);ctx.lineTo(-8,5.8);ctx.lineTo(-10,5.4);ctx.lineTo(-8,-5);},0);
      shaped('#41553d',()=>{ctx.moveTo(6,-16);ctx.lineTo(9,-15);ctx.lineTo(7,-6);ctx.lineTo(10,6.1);ctx.lineTo(5,5.5);ctx.lineTo(3,-4);},0);
      // Vest ends under the belt, not in a floating shield-shaped panel.
      shaped('#a57c50',()=>{ctx.moveTo(-6.1,-20);ctx.quadraticCurveTo(0,-22,6.1,-20);ctx.lineTo(6.2,-13);ctx.quadraticCurveTo(5.6,-9,6.7,-3);ctx.lineTo(-6.7,-3);ctx.quadraticCurveTo(-5.6,-9,-6.2,-13);},.65);
      shaped('#d4b78b',()=>{ctx.moveTo(-3.8,-19);ctx.lineTo(3.8,-19);ctx.lineTo(1.35,-12.3);ctx.lineTo(-1.35,-12.3);},.45);
      shaped('#c39b69',()=>{ctx.moveTo(-5.8,-19);ctx.lineTo(-3.5,-19);ctx.lineTo(-.6,-12.2);ctx.lineTo(-.6,-4.2);ctx.lineTo(-5.8,-4.1);ctx.quadraticCurveTo(-4.7,-11,-5.8,-19);},0);
      shaped('#88613e',()=>{ctx.moveTo(4.8,-18.6);ctx.lineTo(6,-18.4);ctx.lineTo(5.5,-10);ctx.lineTo(6.1,-4.1);ctx.lineTo(2.5,-4.1);ctx.lineTo(2.5,-12);},0);
      line([[0,-12.2],[0,-4]],'#68472d',.62);
      for(let y=-11;y<=-6;y+=2.4){line([[-1.6,y],[1.6,y+.65]],'#e1c092',.52);line([[1.6,y],[-1.6,y+.65]],'#d2ad7d',.42);}
      for(const t of [-1,1]){
        curve('#d1a875',.44,()=>{ctx.moveTo(t*5.4,-16.3);ctx.quadraticCurveTo(t*4.6,-10,t*5.7,-5.1);});
        curve('#9b9c70',.55,()=>{ctx.moveTo(t*8,-3);ctx.lineTo(t*10,5.6);ctx.quadraticCurveTo(t*5.8,7,t*1.5,4.7);});
      }
      // The string is behind the forward-held arm, avoiding a false break in its silhouette.
      line([[15.2,-28.7],[13.3,14.6]],'#e0cfaa',.48);
      // Relaxed right arm and left bow arm: continuous sleeve from shoulder to rounded elbow.
      shaped('#9d794f',()=>{ctx.moveTo(-9,-18);ctx.quadraticCurveTo(-14,-19,-15,-12);ctx.lineTo(-16.8,-3);ctx.lineTo(-12,0);ctx.lineTo(-9,-8);ctx.lineTo(-7,-15);});
      shaped('#9d794f',()=>{ctx.moveTo(8.9,-18.1);ctx.quadraticCurveTo(13.9,-19,14.9,-13.8);ctx.quadraticCurveTo(15.8,-10.9,16,-9.1);ctx.quadraticCurveTo(17.2,-9.6,18.8,-10.1);ctx.lineTo(20,-5.7);ctx.quadraticCurveTo(17.5,-3.6,14.5,-2.5);ctx.quadraticCurveTo(12,-2,10.9,-4.9);ctx.quadraticCurveTo(8.7,-9.4,8.4,-13.4);ctx.quadraticCurveTo(8.2,-16,8.9,-18.1);});
      shaped('#b58d5c',()=>{ctx.moveTo(10.7,-15.7);ctx.quadraticCurveTo(13.1,-15.9,13.6,-12.8);ctx.quadraticCurveTo(14.1,-10.6,14.5,-8.7);ctx.quadraticCurveTo(12.7,-9.1,11.6,-10.7);ctx.lineTo(10.3,-14);},0);
      shaped('#805b3d',()=>{ctx.moveTo(10.4,-11.5);ctx.quadraticCurveTo(11.4,-6.6,12.6,-4.5);ctx.quadraticCurveTo(13.6,-3.1,15.3,-4.1);ctx.lineTo(18.5,-5.9);ctx.lineTo(17.5,-6.6);ctx.quadraticCurveTo(14.6,-4.7,13.6,-6.6);ctx.quadraticCurveTo(12.2,-9.6,10.4,-11.5);},0);
      curve('#765437',.48,()=>{ctx.moveTo(14.8,-9.2);ctx.quadraticCurveTo(14.3,-7.8,14.9,-6.8);});
      curve('#d1a775',.7,()=>{ctx.moveTo(-11.2,-13);ctx.quadraticCurveTo(-13,-11.5,-14,-10.2);});
      shaped('#795337',()=>{ctx.moveTo(-15,-8);ctx.lineTo(-10.9,-6);ctx.lineTo(-11.7,-.65);ctx.lineTo(-17,-2);},.65);
      // Fitted forearm bracer follows the diagonal forearm axis, leaving the elbow free.
      shaped('#795337',()=>{ctx.moveTo(15.1,-8.6);ctx.quadraticCurveTo(17.1,-9.4,18.6,-10);ctx.quadraticCurveTo(19.6,-8.1,19.9,-5.8);ctx.quadraticCurveTo(17.8,-4.4,15.9,-3.9);ctx.quadraticCurveTo(15.4,-6.1,15.1,-8.6);},.65);
      shaped('#956d48',()=>{ctx.moveTo(15.7,-8.5);ctx.lineTo(17.9,-9.35);ctx.quadraticCurveTo(18.8,-7.7,19,-6.3);ctx.lineTo(16.5,-4.9);ctx.quadraticCurveTo(15.9,-6.7,15.7,-8.5);},0);
      curve('#b99062',.55,()=>{ctx.moveTo(16.3,-8.9);ctx.quadraticCurveTo(16.8,-6.5,17.2,-4.8);});
      curve('#b99062',.55,()=>{ctx.moveTo(18,-9.6);ctx.quadraticCurveTo(18.7,-7.6,19,-5.6);});
      for(const yy of [-6.1,-3.8])line([[-15.6,yy],[-12.4,yy+1]],'#b99062',.55);
      // Left palm overlaps cuff; distinct thumb, knuckles and finger seams.
      shaped('#694b36',()=>{ctx.moveTo(-16.7,-2.3);ctx.quadraticCurveTo(-14.5,-3.2,-11.8,-1.1);ctx.lineTo(-11.2,1.6);ctx.quadraticCurveTo(-11.5,4.1,-14,4.4);ctx.quadraticCurveTo(-17.2,4,-17.5,1.1);},.7);
      shaped('#d9ab82',()=>{ctx.moveTo(-16.6,.3);ctx.quadraticCurveTo(-14.7,-.6,-12.2,.6);ctx.lineTo(-12.1,2.2);ctx.quadraticCurveTo(-12.4,4,-14.3,3.8);ctx.quadraticCurveTo(-16.8,3.7,-16.6,1.8);},.42);
      for(const x of [-15.5,-14.3,-13.2])line([[x,1.1],[x+.1,3.1]],'#8e6348',.4);
      shaped('#e3b78f',()=>{ctx.moveTo(-12.4,-.9);ctx.quadraticCurveTo(-10.9,-.8,-10.9,.8);ctx.quadraticCurveTo(-11.1,2.4,-12.3,1.8);ctx.lineTo(-13,.1);},.45);
      // Shoulder mantle, natural curved edge and tapered fringe tabs.
      shaped('#ae8354',()=>{ctx.moveTo(-9,-23);ctx.quadraticCurveTo(-15,-21,-17,-15);ctx.quadraticCurveTo(-9,-13,-.5,-17);ctx.quadraticCurveTo(7,-13,16,-15);ctx.quadraticCurveTo(13,-21,8,-23);});
      for(const t of [-1,1])for(let i=0;i<6;i++){
        const x=t*(4.5+i*2.05),y=-15.6+i*.22;const len=2.6+(i%3)*.4;
        shaped(i%2?'#b98e5e':'#cc9e67',()=>{ctx.moveTo(x-.72,y);ctx.lineTo(x+.72,y-.05);ctx.quadraticCurveTo(x+t*.4+.4,y+len-.5,x+t*.35,y+len);ctx.lineTo(x+t*.35-.45,y+len-.2);},.32);
      }
      shaped(crowned?'#694975':'#c39c70',()=>{ctx.moveTo(-9,-23);ctx.quadraticCurveTo(-13,-21,-15.8,-16);ctx.quadraticCurveTo(-9,-15,-.5,-18.2);ctx.quadraticCurveTo(7,-15,15,-16);ctx.quadraticCurveTo(11,-21,8,-23);},.48);
      for(const t of [-1,1])curve(crowned?'#d6b77a':'#795b40',.6,()=>{ctx.moveTo(t*3,-19.5);ctx.quadraticCurveTo(t*9,-17.2,t*14,-17.5);});
      // Quiver harness wraps from rear left shoulder to right hip; the belt overlaps its end.
      shaped('#63432e',()=>{ctx.moveTo(-10.5,-22.2);ctx.quadraticCurveTo(-9.5,-21.1,-7.7,-21.6);ctx.quadraticCurveTo(0,-13,10.4,-5.4);ctx.lineTo(10.6,-2.6);ctx.lineTo(8.1,-1.9);ctx.quadraticCurveTo(-1.7,-10.7,-10.5,-22.2);},.68);
      curve('#c49b6b',.43,()=>{ctx.moveTo(-9.5,-21.6);ctx.quadraticCurveTo(-.2,-12.2,9.4,-4.3);});
      curve('#956b49',.38,()=>{ctx.moveTo(-8.9,-19.7);ctx.quadraticCurveTo(-.9,-10.5,8.1,-3.3);});
      // A small sliding brass strap adjuster, aligned with the diagonal leather.
      ctx.save();ctx.translate(-4.1,-14.8);ctx.rotate(-.8);
      shaped('#c9a568',()=>{ctx.moveTo(-1.65,-1.8);ctx.lineTo(1.65,-1.8);ctx.lineTo(1.65,1.8);ctx.lineTo(-1.65,1.8);},.38);
      poly([[-.9,-1.05],[.9,-1.05],[.9,1.05],[-.9,1.05]],'#69482f',0);line([[-1.1,0],[1.1,0]],'#d6b77e',.52);ctx.restore();
      shaped('#614432',()=>{ctx.moveTo(-10,-5);ctx.quadraticCurveTo(0,-3.5,10,-5);ctx.lineTo(10,-1.4);ctx.quadraticCurveTo(0,0,-10,-1.4);},.65);
      curve('#a57d51',.55,()=>{ctx.moveTo(-9,-4.1);ctx.quadraticCurveTo(0,-2.9,9,-4.1);});
      poly([[-2.3,-4.7],[2.6,-4.5],[2.6,-.6],[-2.3,-.7]],'#d3b46c',.6);poly([[-1.15,-3.6],[1.4,-3.5],[1.4,-1.6],[-1.15,-1.7]],'#614432',0);line([[0,-2.6],[2,-2.6]],'#d3b46c',.6);
      shaped('#765136',()=>{ctx.moveTo(-10,-2.5);ctx.lineTo(-5,-1.6);ctx.lineTo(-5,4.1);ctx.quadraticCurveTo(-7.9,5.8,-10.9,3.7);},.65);
      shaped('#a47a50',()=>{ctx.moveTo(-10,-2.5);ctx.lineTo(-5,-1.6);ctx.lineTo(-5.2,.4);ctx.quadraticCurveTo(-7.6,2,-10.4,.4);},.55);oval(-7.8,.4,.58,.65,'#d3b46c',.3);
      // Scarf and tailored hood: angled apex, deep opening and asymmetric folds.
      shaped('#586c46',()=>{ctx.moveTo(-7,-25);ctx.quadraticCurveTo(0,-28,8,-25);ctx.lineTo(10,-21);ctx.quadraticCurveTo(2,-18,-9,-21);},.7);
      curve('#849264',.75,()=>{ctx.moveTo(-8,-23);ctx.quadraticCurveTo(0,-20,7,-23);});
      shaped('#42583d',()=>{ctx.moveTo(-10,-22);ctx.quadraticCurveTo(-14,-27,-12.9,-34);ctx.quadraticCurveTo(-13.5,-39,-6,-42.4);ctx.lineTo(-1.8,-45);ctx.quadraticCurveTo(8,-43,11.2,-37);ctx.quadraticCurveTo(13.8,-29,10,-22.3);ctx.lineTo(5.8,-24.5);ctx.lineTo(-5.7,-24.5);});
      shaped('#61764d',()=>{ctx.moveTo(-12.1,-35);ctx.quadraticCurveTo(-10,-40,-2,-44.1);ctx.quadraticCurveTo(4,-42.7,7.7,-39.4);ctx.quadraticCurveTo(0,-40.6,-8,-34);ctx.lineTo(-11.8,-27);},0);
      shaped('#2e402f',()=>{ctx.moveTo(8,-39);ctx.quadraticCurveTo(13.2,-33.8,10,-23);ctx.lineTo(5.3,-25);ctx.lineTo(7.6,-32);},0);
      shaped('#26362b',()=>{ctx.moveTo(-9.3,-31.6);ctx.quadraticCurveTo(-5.6,-39,2.2,-38.4);ctx.quadraticCurveTo(9,-37.3,8.7,-30);ctx.lineTo(5.8,-24);ctx.lineTo(-6,-24);},.5);
      curve('#829267',.6,()=>{ctx.moveTo(-11,-30);ctx.quadraticCurveTo(-7,-38,1,-39.6);ctx.quadraticCurveTo(7,-40,10,-35.4);});
      curve('#34462f',.5,()=>{ctx.moveTo(-2,-44);ctx.quadraticCurveTo(-6,-42,-7,-39.3);});
      // Adult angular face, compact jaw, restrained blond hair and goatee.
      shaped('#d8a77e',()=>{ctx.moveTo(-6.7,-33);ctx.quadraticCurveTo(-1,-37.8,6.5,-33.8);ctx.lineTo(6.2,-28);ctx.quadraticCurveTo(5.4,-24.9,2.4,-23.4);ctx.lineTo(-1.5,-23.2);ctx.quadraticCurveTo(-5.6,-24.6,-6.5,-28.4);},.65);
      shaped('#bc8b67',()=>{ctx.moveTo(4,-34);ctx.lineTo(6.2,-33);ctx.lineTo(5.8,-28);ctx.quadraticCurveTo(4.8,-25.7,2,-23.7);ctx.lineTo(1.6,-25.7);ctx.lineTo(3.8,-28);},0);
      shaped('#ebbf96',()=>{ctx.moveTo(-5.8,-32.8);ctx.lineTo(-3.8,-34);ctx.lineTo(-2.3,-30.4);ctx.lineTo(-3.1,-27.7);ctx.lineTo(-5.5,-28.8);},0);
      shaped('#bf9959',()=>{ctx.moveTo(-7,-32.5);ctx.quadraticCurveTo(-6.5,-37.6,.4,-37.6);ctx.quadraticCurveTo(5.8,-37.3,7.1,-33.2);ctx.quadraticCurveTo(4,-35.1,1.8,-33.1);ctx.lineTo(2.1,-35.3);ctx.quadraticCurveTo(-1,-33.2,-4.1,-32.6);ctx.lineTo(-3.7,-34.4);ctx.lineTo(-6.2,-32.4);},.42);
      curve('#ebc67c',.5,()=>{ctx.moveTo(-5.3,-35.4);ctx.quadraticCurveTo(-2.8,-36.6,1,-36.7);});
      for(const t of [-1,1]){
        line([[t*1.7,-31.1],[t*4.8,-32]],'#795e3d',.85);
        shaped('#e8d4ad',()=>{ctx.moveTo(t*1.9,-30);ctx.quadraticCurveTo(t*3.6,-30.7,t*4.5,-30.2);ctx.quadraticCurveTo(t*3.1,-29.1,t*1.9,-30);},.35);
        oval(t*3.1,-29.9,.6,.76,'#33483b',0);
      }
      line([[.15,-30],[-.7,-27.5],[.85,-27.2]],'#a67960',.55);
      shaped('#b38a47',()=>{ctx.moveTo(-3.4,-26.35);ctx.quadraticCurveTo(-1.2,-27,0,-26.35);ctx.quadraticCurveTo(1.4,-27,3.4,-26.4);ctx.lineTo(2.7,-25.8);ctx.quadraticCurveTo(1,-26,0,-25.8);ctx.quadraticCurveTo(-1.2,-26,-2.7,-25.7);},.32);
      line([[-1.4,-25.25],[1.4,-25.25]],'#805747',.5);
      shaped('#bb9251',()=>{ctx.moveTo(-2.3,-24.8);ctx.quadraticCurveTo(0,-24.3,2.3,-24.8);ctx.lineTo(1.65,-22.65);ctx.lineTo(0,-21.2);ctx.lineTo(-1.6,-22.6);},.43);line([[-.2,-24],[0,-22.4]],'#e6c37f',.5);
      if (crowned) {
        // Royal hunting circlet follows the same hood and does not cover the face.
        curve('#d6b77a',.65,()=>{ctx.moveTo(-11,-30);ctx.quadraticCurveTo(-7,-38,1,-39.6);ctx.quadraticCurveTo(7,-40,10,-35.4);});
        shaped('#c69b52',()=>{ctx.moveTo(-10,-40);ctx.lineTo(-10.8,-45);ctx.lineTo(-6,-43.1);ctx.lineTo(-2,-48.6);ctx.lineTo(2.8,-44.4);ctx.lineTo(7,-46);ctx.lineTo(8.8,-40.1);ctx.quadraticCurveTo(0,-43,-10,-40);},.65);
        curve('#f0d18b',.55,()=>{ctx.moveTo(-9.5,-41);ctx.quadraticCurveTo(-1,-44,8.2,-41);});
        poly([[-2,-47],[-.1,-44.6],[-2,-42.2],[-3.9,-44.6]],'#9367ab',.35);
        oval(-6.9,-42.7,.55,.6,'#eee0af',.22);oval(5.3,-42.5,.55,.6,'#eee0af',.22);
        // Small royal clasp on the cowl; retain the functional quiver harness.
        oval(0,-20.5,1.65,1.65,'#d3b46c',.42);
        poly([[0,-21.7],[.85,-20.5],[0,-19.3],[-.85,-20.5]],'#9567a7',.25);
      }
      // Close-held recurved hunting bow: horn nocks, laminated limbs and wrapped grip.
      // The string was drawn behind the bow arm; the handle is centered inside the hand.
      shaped('#67432d',()=>{ctx.moveTo(15.2,-29.3);ctx.quadraticCurveTo(13.6,-27.7,15.1,-25.7);ctx.bezierCurveTo(19.6,-19.4,22.2,-13.7,21.5,-7.6);ctx.bezierCurveTo(21.3,-1.3,18.4,5.7,13.5,11.9);ctx.quadraticCurveTo(12.3,13.8,13.3,15.1);ctx.quadraticCurveTo(14.5,15.3,14.9,13.3);ctx.bezierCurveTo(20.5,7.2,23.5,-.9,23.6,-7.5);ctx.bezierCurveTo(24.3,-14.2,21.2,-20.2,16.7,-26.1);ctx.quadraticCurveTo(15.7,-27.6,16.1,-29.3);},.68);
      shaped('#b07c49',()=>{ctx.moveTo(15.5,-27);ctx.bezierCurveTo(19.8,-20.1,22.9,-14.1,22.6,-7.5);ctx.bezierCurveTo(22.4,-.7,19.2,7.2,13.9,13.4);ctx.bezierCurveTo(18.5,6.7,21.6,-1.3,21.8,-7.6);ctx.bezierCurveTo(22.3,-14,19.1,-20.2,15.5,-27);},0);
      curve('#d8b481',.43,()=>{ctx.moveTo(15.7,-26.6);ctx.bezierCurveTo(20.7,-19.3,23.1,-13.4,22.9,-7.5);ctx.bezierCurveTo(22.8,-.8,19.1,7.2,14.1,13.3);});
      curve('#4d3528',.42,()=>{ctx.moveTo(16.6,-24.2);ctx.bezierCurveTo(20.4,-18.8,21.8,-14.5,21.7,-11);});
      curve('#4d3528',.42,()=>{ctx.moveTo(22,-3.2);ctx.quadraticCurveTo(20.2,4.2,16.3,9.9);});
      // Dark horn overlays, limb bindings and leather handle.
      shaped('#504034',()=>{ctx.moveTo(15.2,-29.3);ctx.quadraticCurveTo(13.8,-27.7,15.1,-25.8);ctx.lineTo(16.8,-26.5);ctx.quadraticCurveTo(15.8,-28,16.1,-29.3);},.35);
      shaped('#504034',()=>{ctx.moveTo(13.5,11.9);ctx.quadraticCurveTo(12.3,13.8,13.3,15.1);ctx.quadraticCurveTo(14.5,15.3,14.9,13.3);ctx.lineTo(15.5,12.3);},.35);
      for(const [x,y,angle] of [[20.5,-17.3,-.48],[19.8,3.6,.48]]){ctx.save();ctx.translate(x,y);ctx.rotate(angle);shaped(crowned?'#d3b46c':'#b7a17b',()=>{ctx.moveTo(-.95,-.9);ctx.lineTo(1.3,-.9);ctx.lineTo(1.3,.9);ctx.lineTo(-.95,.9);},.3);line([[-.75,0],[1.1,0]],'#70583d',.3);ctx.restore();}
      shaped('#5d4635',()=>{ctx.moveTo(21.6,-11.3);ctx.lineTo(23.5,-11.1);ctx.quadraticCurveTo(24,-7,23.1,-2.5);ctx.lineTo(21,-2.8);ctx.quadraticCurveTo(21.7,-7,21.6,-11.3);},.48);
      for(let y=-10.6;y<-2.8;y+=1.15)line([[21.65-(y>-5?.35:0),y],[23.25-(y>-5?.25:0),y+.24]],'#b69a73',.48);
      // The bow fist is roughly as wide as the wrist/cuff and encloses the handle.
      shaped('#684a35',()=>{ctx.moveTo(18.1,-9.6);ctx.quadraticCurveTo(19.3,-10.4,20.8,-9.4);ctx.lineTo(22,-7.8);ctx.lineTo(21.5,-4);ctx.quadraticCurveTo(19.9,-3.6,19,-4.9);ctx.quadraticCurveTo(18.4,-6.9,18.1,-9.6);},.68);
      shaped('#d9a77e',()=>{ctx.moveTo(19.7,-9.8);ctx.quadraticCurveTo(21.2,-10.8,23.2,-9.4);ctx.quadraticCurveTo(24.6,-9.2,24.4,-8);ctx.quadraticCurveTo(25,-7.2,24.4,-6.4);ctx.quadraticCurveTo(24.9,-5.5,24.1,-4.8);ctx.quadraticCurveTo(24.1,-3.6,22.6,-3.5);ctx.lineTo(20.2,-4.3);ctx.quadraticCurveTo(18.9,-5.8,19.7,-9.8);},.7);
      for(const y of [-8,-6.6,-5.2])curve('#996f51',.45,()=>{ctx.moveTo(21.2,y-.5);ctx.quadraticCurveTo(22.6,y+.25,24.25,y);});
      shaped('#e3b78f',()=>{ctx.moveTo(18.8,-9.4);ctx.quadraticCurveTo(19.5,-11.1,21,-10.8);ctx.quadraticCurveTo(22.2,-10.3,21.5,-9.1);ctx.lineTo(20.5,-7.7);ctx.quadraticCurveTo(19.3,-7.2,18.8,-8.2);},.48);
      ctx.restore();
    }

    function hero(role) {
      if (role === 'ranger') return rangerHero();
      if (role === 'paladin') return paladinHero(false);
      if (role === 'rogue') return rogueHero(false);
      const cape = role === 'paladin' ? '#785848' : role === 'mage' ? '#394f78' : '#355643';
      shaped(cape, () => {
        ctx.moveTo(-10, -21);
        ctx.quadraticCurveTo(-18, -8, -19, 10);
        ctx.quadraticCurveTo(-8, 15, 0, 11);
        ctx.quadraticCurveTo(9, 16, 18, 10);
        ctx.quadraticCurveTo(16, -9, 10, -21);
      });
      line(
        [
          [-14, -7],
          [-15, 9],
          [-6, 11],
        ],
        '#a09b76',
        0.9,
      );
      human(role);
      oval(0, -16, 2, 2, gold);
    }

    function crownedHero(role, openFace = false) {
      if (role === 'ranger') return rangerHero(true);
      if (role === 'paladin' && !openFace) return paladinHero(true);
      if (role === 'rogue') return rogueHero(true);
      const purple = '#4c405e',
        trim = '#d9b978',
        metal = role === 'paladin' ? '#9696a6' : '#697a82';
      shaped(purple, () => {
        ctx.moveTo(-11, -22);
        ctx.bezierCurveTo(-19, -14, -21, 1, -20, 11);
        ctx.quadraticCurveTo(-8, 15, 0, 11);
        ctx.quadraticCurveTo(10, 15, 20, 10);
        ctx.quadraticCurveTo(19, -10, 11, -22);
      });
      line(
        [
          [-15, -11],
          [-16, 8],
          [-7, 11],
        ],
        trim,
        1.2,
      );
      line(
        [
          [15, -11],
          [16, 8],
          [8, 11],
        ],
        trim,
        1.2,
      );
      if (role === 'ranger') backQuiver();
      humanoid(
        role === 'mage' ? '#637ca5' : role === 'ranger' ? '#536b58' : '#68717f',
        skin,
        1,
        false,
      );
      grip(-15, -1);
      if (role === 'mage') {
        shaped('#596f97', () => {
          ctx.moveTo(-8, -17);
          ctx.lineTo(-14, 9);
          ctx.quadraticCurveTo(0, 15, 14, 9);
          ctx.lineTo(8, -17);
        });
        for (const x of [-7, 7])
          line(
            [
              [x, -15],
              [x * 1.6, 9],
            ],
            trim,
            1.4,
          );
        line(
          [
            [0, -16],
            [0, 7],
          ],
          '#3d405a',
          1.5,
        );
        acceptedStaff();
        grip(17, -1);
        mageHead(true);
      } else if (role === 'ranger') {
        face(0, -29, skin, 1, false, 'stern');
        coiffure('short', '#c2a05c');
        beard('goatee');
        line(
          [
            [-8, -17],
            [7, -4],
          ],
          '#b19a69',
          3,
        );
        bow(18, -7);
        grip(17, -5);
        grip(-15, -1);
        softPoly(
          [
            [-12, -20],
            [-18, -12],
            [-8, -10],
            [0, -17],
            [8, -10],
            [15, -13],
            [11, -20],
          ],
          purple,
          3,
        );
        line(
          [
            [-10, -17],
            [0, -13],
            [10, -17],
          ],
          trim,
          1.4,
        );
      } else {
        softPoly(
          [
            [-10, -19],
            [0, -23],
            [10, -19],
            [9, -3],
            [0, 0],
            [-9, -3],
          ],
          metal,
          3,
        );
        for (const side of [-1, 1]) {
          softPoly(
            [
              [side * 9, -19],
              [side * 15, -23],
              [side * 21, -17],
              [side * 18, -10],
              [side * 11, -11],
            ],
            metal,
            3,
          );
          line(
            [
              [side * 12, -18],
              [side * 18, -17],
            ],
            trim,
            1.3,
          );
        }
        line(
          [
            [0, -20],
            [0, -3],
          ],
          '#c7c6be',
          1.2,
        );
        sword(18, -16);
        shield(-20, -1, '#65516e');
        grip(20, -5, '#9696a6');
        if (openFace) {
          // The Dark Lord retains his accepted open face; hero visor changes are separate.
          shaped('#687583', () => {
            ctx.moveTo(-9, -29);
            ctx.lineTo(-10, -39);
            ctx.quadraticCurveTo(0, -47, 10, -39);
            ctx.lineTo(9, -29);
            ctx.lineTo(6, -35);
            ctx.lineTo(-6, -35);
          });
        } else plateHelmet(true, true);
      }
      if (role !== 'mage') royalCrown(-40);
      poly(
        [
          [0, -17],
          [3, -13],
          [0, -9],
          [-3, -13],
        ],
        '#b595b7',
      );
      oval(0, -13, 1, 1, trim);
    }

    // Owner-approved December 14 Paladin art, isolated from shared character helpers.
    function paladinHero(crowned = false) {
      const surcoat = crowned ? '#65516e' : '#497694',
        trim = crowned ? '#d9b978' : '#c9b87c';
      // Draw actual alternating interlocking ring silhouettes, clipped to each mail panel.
      function mailPatch(v) {
        softPoly(v, '#687d82', 1.1);
        ctx.save();
        tracePoly(v, 1.1);
        ctx.clip();
        const xs = v.map((p) => p[0]),
          ys = v.map((p) => p[1]);
        let row = 0;
        for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y += 2.2, row++) {
          let col = 0;
          for (let x = Math.min(...xs) - 1 + (row % 2) * 1.15; x <= Math.max(...xs) + 1; x += 2.3, col++) {
            const angle = (row + col) % 2 ? 0.42 : -0.42;
            ctx.beginPath();
            ctx.ellipse(x, y, 1.25, 0.82, angle, 0, Math.PI * 2);
            ctx.strokeStyle = '#384c52';
            ctx.lineWidth = 0.62;
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(x, y, 1.25, 0.82, angle, Math.PI, Math.PI * 1.8);
            ctx.strokeStyle = '#bac8c5';
            ctx.lineWidth = 0.42;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      function armMail(side, x, y) {
        mailPatch([
          [side * 8, -19], [side * 12.9, -18.5], [side * 15.3, -12],
          [x + side * 2.7, y - 3.2], [x + side * 2.2, y - 0.6],
          [x - side * 2.5, y - 0.6], [side * 10.7, -10], [side * 7.5, -14],
        ]);
        softPoly([
          [x - side * 2.6, y - 4.4], [x + side * 2.8, y - 4.4],
          [x + side * 2.8, y - 1.6], [x - side * 2.6, y - 1.6],
        ], '#81949b', 0.7);
        line([[x - 1.9, y - 3.6], [x + 1.9, y - 3.6]], '#c4d1ce', 0.65);
      }
      function gauntlet(x, y, side = 1) {
        // All visible finger plates and thumb are the same steel, no tan finger segments.
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(side, 1);
        shaped('#566a73', () => {
          ctx.moveTo(-2.7, -3.3);
          ctx.quadraticCurveTo(0, -4, 2.5, -3);
          ctx.quadraticCurveTo(3.8, -1, 3.1, 2.1);
          ctx.quadraticCurveTo(2.6, 3.7, 0, 3.6);
          ctx.quadraticCurveTo(-3.7, 3.4, -3.3, 0);
          ctx.lineTo(-2.7, -3.3);
        }, 0.8);
        for (const d of [-2.4, -0.4, 1.6]) {
          shaped('#a4b4b9', () => {
            ctx.moveTo(-0.6, d);
            ctx.quadraticCurveTo(1.1, d - 0.5, 2.6, d);
            ctx.quadraticCurveTo(3.1, d + 0.8, 2.5, d + 1.45);
            ctx.lineTo(-0.5, d + 1.45);
            ctx.quadraticCurveTo(-1.1, d + 0.7, -0.6, d);
          }, 0.55);
          line([[0, d + 0.25], [1.9, d + 0.25]], '#d2dbd7', 0.4);
        }
        shaped('#98abb2', () => {
          ctx.moveTo(-2.4, -2);
          ctx.quadraticCurveTo(-0.8, -2.4, -0.8, -0.2);
          ctx.lineTo(-1.4, 1.8);
          ctx.quadraticCurveTo(-3.2, 1.9, -3, 0.2);
        }, 0.6);
        ctx.restore();
      }
      function boot(s) {
        // Keep the original foot footprint and y=13 anchor; model leather and sole locally.
        oval(s * 7, 13, 5, 3, '#42382e');
        fillOval(s * 7 - 0.6, 12.25, 3.7, 1.9, '#6d533d', 0.85);
        line([[s * 7 - 3.5, 14.4], [s * 7 + 3.3, 14.4]], '#292d2a', 0.8);
        line([[s * 7 - 2, 11.6], [s * 7 + 1.6, 11.6]], '#a18560', 0.55);
      }
      function paladinCrown() {
        // Retain the established three-point silhouette and gem, add subdued metal facets.
        const y = -40;
        shaped('#d3b46c', () => {
          ctx.moveTo(-10, y); ctx.lineTo(-13, y - 10); ctx.lineTo(-5, y - 6);
          ctx.lineTo(0, y - 14); ctx.lineTo(5, y - 6); ctx.lineTo(13, y - 10);
          ctx.lineTo(10, y); ctx.quadraticCurveTo(0, y + 3, -10, y);
        });
        ctx.fillStyle = '#a98849';
        ctx.beginPath(); ctx.moveTo(0, y - 12); ctx.lineTo(5, y - 5);
        ctx.lineTo(11.4, y - 8); ctx.lineTo(9.1, y - 0.8);
        ctx.quadraticCurveTo(4, y + 0.8, 0, y + 0.8); ctx.closePath(); ctx.fill();
        line([[-10.4, y - 7.9], [-5, y - 4.4], [0, y - 12]], '#f0d79a', 0.65);
        line([[-10, y], [0, y + 1], [10, y]], '#8f713d', 1.5);
        line([[-9, y - 0.8], [0, y + 0.1], [9, y - 0.8]], '#e9cb83', 0.55);
        poly([[0, y - 9], [3, y - 5], [0, y - 1], [-3, y - 5]], '#bc93c3');
        fillOval(-0.7, y - 5.5, 0.8, 1, '#f9e2ed');
      }
      function knightSword(x, y) {
        // Fourteenth-century one-handed arming sword; restrained steel hilt,
        // tapered double-edged blade, shallow fuller and small wheel pommel.
        const g = y - 5.1;
        shaped(
          '#a8b8bc',
          () => {
            ctx.moveTo(x - 2.7, g - 1.5);
            ctx.lineTo(x - 1.65, g - 23.5);
            ctx.lineTo(x, g - 29);
            ctx.lineTo(x + 1.65, g - 23.5);
            ctx.lineTo(x + 2.7, g - 1.5);
            ctx.lineTo(x, g - 0.7);
          },
          0.95,
        );
        shaped(
          '#728892',
          () => {
            ctx.moveTo(x, g - 28);
            ctx.lineTo(x + 1.65, g - 23.5);
            ctx.lineTo(x + 2.7, g - 1.5);
            ctx.lineTo(x, g - 0.7);
          },
          0.4,
        );
        line(
          [
            [x - 1.1, g - 23],
            [x - 2, g - 3.5],
          ],
          '#e4e7da',
          0.65,
        );
        line(
          [
            [x, g - 20],
            [x, g - 4],
          ],
          '#536975',
          0.8,
        );
        softRect(x - 1.5, g + 1, 3, 10.1, '#5d4635', 0.7);
        for (const k of [2.5, 4.5, 6.5, 8.5])
          line(
            [
              [x - 1.2, g + k],
              [x + 1.1, g + k + 0.5],
            ],
            '#aa8865',
            0.55,
          );
        shaped(
          '#aeb5af',
          () => {
            ctx.moveTo(x - 5.7, g - 0.9);
            ctx.lineTo(x - 2.4, g - 1.4);
            ctx.lineTo(x + 2.4, g - 1.4);
            ctx.lineTo(x + 5.7, g - 0.9);
            ctx.lineTo(x + 5.7, g + 0.7);
            ctx.lineTo(x + 2.4, g + 1.1);
            ctx.lineTo(x - 2.4, g + 1.1);
            ctx.lineTo(x - 5.7, g + 0.7);
          },
          0.8,
        );
        line(
          [
            [x - 4.7, g - 0.5],
            [x + 4.7, g - 0.5],
          ],
          '#e2dfcf',
          0.55,
        );
        oval(x, g + 11.4, 2.45, 2.2, '#929e9f');
        oval(x, g + 11.4, 1.05, 0.95, '#c1c5b6');
      }
      function heater(x, y, c) {
        shaped('#b2a479', () => {
          ctx.moveTo(x - 9.4, y - 12);
          ctx.lineTo(x + 9.4, y - 12);
          ctx.lineTo(x + 9, y + 1);
          ctx.quadraticCurveTo(x + 7, y + 9, x, y + 15);
          ctx.quadraticCurveTo(x - 7, y + 9, x - 9, y + 1);
        });
        shaped(c, () => {
          ctx.moveTo(x - 7.5, y - 10.3);
          ctx.lineTo(x + 7.5, y - 10.3);
          ctx.lineTo(x + 7.2, y + 1);
          ctx.quadraticCurveTo(x + 5.7, y + 8, x, y + 12.5);
          ctx.quadraticCurveTo(x - 5.7, y + 8, x - 7.2, y + 1);
        }, 0.65);
        // The continuous rim is already formed by the two nested shield paths.
        line([[x, y - 8], [x, y + 8]], '#dfc67f', 1.7);
        line([[x - 4, y - 3], [x + 4, y - 3]], '#dfc67f', 1.7);
      }
      function helm() {
        mailPatch([[-10, -33], [10, -33], [10, -20], [6, -17], [-6, -17], [-10, -20]]);
        shaped('#a9bac0', () => {
          ctx.moveTo(-10, -24);
          ctx.lineTo(-11, -38);
          ctx.quadraticCurveTo(-10, -42, -5, -44);
          ctx.lineTo(6, -44);
          ctx.quadraticCurveTo(10, -42, 11, -38);
          ctx.lineTo(10, -24);
          ctx.quadraticCurveTo(0, -20, -10, -24);
        });
        shaped('#71858f', () => {
          ctx.moveTo(1, -44);
          ctx.lineTo(6, -44);
          ctx.quadraticCurveTo(10, -42, 11, -38);
          ctx.lineTo(10, -24);
          ctx.lineTo(1, -22);
        }, 0.65);
        line([[-8, -34], [-1, -34]], '#25312d', 1.65);
        line([[2, -34], [8, -34]], '#25312d', 1.65);
        line([[-0.5, -42], [-0.5, -24]], '#dce0d6', 0.55);
        line([[-9, -38], [9, -38]], '#c4b58a', 1.3);
        for (let y = -30; y <= -26; y += 2.4)
          for (const x of [-5, -2, 3, 6]) fillOval(x, y, 0.45, 0.45, '#405359');
        if (crowned) paladinCrown();
      }
      if (crowned) {
        shaped('#4c405e', () => {
          ctx.moveTo(-11, -22);
          ctx.bezierCurveTo(-19, -14, -21, 1, -20, 11);
          ctx.quadraticCurveTo(-8, 15, 0, 11);
          ctx.quadraticCurveTo(10, 15, 20, 10);
          ctx.quadraticCurveTo(19, -10, 11, -22);
        });
        line([[-15, -11], [-16, 8], [-7, 11]], '#d9b978', 1.2);
        line([[15, -11], [16, 8], [8, 11]], '#d9b978', 1.2);
      } else {
        shaped('#785848', () => {
          ctx.moveTo(-10, -21);
          ctx.quadraticCurveTo(-18, -8, -19, 10);
          ctx.quadraticCurveTo(-8, 15, 0, 11);
          ctx.quadraticCurveTo(9, 16, 18, 10);
          ctx.quadraticCurveTo(16, -9, 10, -21);
        });
        line([[-14, -7], [-15, 9], [-6, 11]], '#a09b76', 0.9);
        line([[14, -7], [15, 9], [6, 11]], '#a09b76', 0.9);
      }
      // Matching cape folds on both sides, behind the mail and equipment.
      for (const s of [-1, 1]) {
        ctx.fillStyle = crowned ? '#3c324c' : '#654735';
        ctx.beginPath(); ctx.moveTo(s * 10, -17); ctx.quadraticCurveTo(s * 13, -5, s * 12, 11);
        ctx.lineTo(s * 9, 11); ctx.quadraticCurveTo(s * 11, -5, s * 10, -17); ctx.closePath(); ctx.fill();
      }
      const swordX = 15.8,
        swordY = -0.8,
        shieldX = crowned ? -20 : -19,
        shieldHandX = shieldX + 9.1;
      // Own the full clothed body: the generic humanoid's tan arms previously protruded.
      for (const s of [-1, 1]) boot(s);
      for (const s of [-1, 1]) {
        mailPatch([[s * 2, 1], [s * 9, 1], [s * 9, 11], [s * 3, 11]]);
        armMail(s, s < 0 ? shieldHandX : swordX, s < 0 ? -1 : swordY);
      }
      mailPatch([[-10, -18], [0, -22], [10, -18], [11, 4], [13, 8], [2, 9], [0, 5], [-2, 9], [-13, 8], [-11, 4]]);
      shaped(surcoat, () => {
        ctx.moveTo(-8, -19);
        ctx.quadraticCurveTo(0, -22, 8, -19);
        ctx.lineTo(9, -5);
        ctx.lineTo(11, 4);
        ctx.lineTo(11, 7);
        ctx.lineTo(2, 7);
        ctx.lineTo(0, 3);
        ctx.lineTo(-2, 7);
        ctx.lineTo(-11, 7);
        ctx.lineTo(-10, 3);
        ctx.lineTo(-9, -5);
      });
      line([[-7, -18], [-7, -6], [-9, 5]], '#91a7a7', 0.85);
      line([[7, -18], [7, -6], [9, 5]], '#33454c', 0.9);
      // Fabric value facets, not an outlined horizontal chest seam.
      ctx.fillStyle = crowned ? '#57455f' : '#3e6580';
      ctx.beginPath();
      ctx.moveTo(3, -19); ctx.lineTo(7.4, -18.3); ctx.lineTo(8.4, -5);
      ctx.lineTo(10.1, 6.1); ctx.lineTo(3, 6.1); ctx.lineTo(1.5, 3);
      ctx.lineTo(3.5, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = crowned ? '#725f7c' : '#527e9b';
      ctx.beginPath();
      ctx.moveTo(-7.2, -18.2); ctx.lineTo(-3.6, -19.1); ctx.lineTo(-4.8, -5);
      ctx.lineTo(-6.5, 6); ctx.lineTo(-9.5, 6); ctx.lineTo(-7.8, -5);
      ctx.closePath(); ctx.fill();
      for (const y of [-16, -11, -6, -1, 4])
        for (const x of [-6, 6]) {
          fillOval(x, y, 0.78, 0.78, trim);
          fillOval(x - 0.18, y - 0.25, 0.32, 0.26, '#e5d6a3');
        }
      line([[-10, 6], [-3, 6], [0, 2.8], [3, 6], [10, 6]], trim, 0.95);
      softRect(-9, -1.5, 18, 2.6, '#6b5138', 0.8);
      softRect(-1.8, -1.5, 3.6, 2.6, trim, 0.5);
      for (const x of [-5, 5]) fillOval(x, -0.2, 0.55, 0.55, '#b49c65');
      line([[0, -17], [0, -8]], trim, 1.8);
      line([[-3.8, -13], [3.8, -13]], trim, 1.8);
      if (crowned) poly([[0, -17], [2, -14], [0, -11], [-2, -14]], '#b595b7');
      helm();
      // The shield overlaps the back of the gripping hand, not the arm's wrist.
      gauntlet(shieldHandX, -1, -1);
      heater(shieldX, -1, surcoat);
      knightSword(swordX, swordY);
      gauntlet(swordX, swordY);
    }

    function protectedSmithBody(color, head = skin, bulk = 1) {
      softRect(-9 * bulk, 2, 7 * bulk, 13, '#39423e', 2.5);
      softRect(2 * bulk, 2, 7 * bulk, 13, '#39423e', 2.5);
      fillPoly(
        [
          [-9 * bulk, 7],
          [-2 * bulk, 7],
          [-2 * bulk, 15],
          [-10 * bulk, 15],
        ],
        '#17201d',
        0.24,
      );
      fillPoly(
        [
          [2 * bulk, 7],
          [9 * bulk, 7],
          [10 * bulk, 15],
          [3 * bulk, 15],
        ],
        '#dbe3d0',
        0.08,
      );
      // Sloped shoulders, connected chest/waist and a draped hem replace a rigid trapezoid.
      ctx.fillStyle = color;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11 * bulk, 5);
      ctx.bezierCurveTo(-12 * bulk, -3, -12 * bulk, -12, -9 * bulk, -17);
      ctx.quadraticCurveTo(0, -22, 9 * bulk, -17);
      ctx.bezierCurveTo(12 * bulk, -12, 12 * bulk, -3, 11 * bulk, 5);
      ctx.quadraticCurveTo(0, 8, -11 * bulk, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      fillPoly(
        [
          [-12 * bulk, 5],
          [-10 * bulk, -18],
          [0, -18],
          [0, 5],
        ],
        '#14211c',
        0.18,
      );
      fillPoly(
        [
          [0, -17],
          [8 * bulk, -17],
          [10 * bulk, 1],
          [0, 1],
        ],
        '#fff2c7',
        0.09,
      );
      oval(0, -28, 8 * bulk, 9, head);
      fillOval(-2.5 * bulk, -31, 3 * bulk, 4, '#fff3dc', 0.22);
      fillOval(3 * bulk, -25, 3 * bulk, 3, '#7c4f43', 0.08);
      line(
        [
          [-9 * bulk, -13],
          [-16 * bulk, -1],
        ],
        color,
        5,
      );
      line(
        [
          [9 * bulk, -13],
          [15 * bulk, -1],
        ],
        color,
        5,
      );
      line(
        [
          [-8 * bulk, -12],
          [-14 * bulk, -2],
        ],
        '#f6e7c7',
        1,
      );
      rect(-9 * bulk, -1, 18 * bulk, 3, '#705c42');
      line(
        [
          [-7 * bulk, 1],
          [7 * bulk, 1],
        ],
        '#b59563',
        1,
      );
    }
    // Orc lineage: broad brow, low ears, heavy muzzle, paired lower tusks,
    // thick neck and articulated limbs. Rank changes kit, never species.
    function specialist(e) {
      const style = {
        thorn: { cloth: '#62856c', cape: '#435b4c', hair: '#765d43', trim: '#d0be78' },
        crypt: { cloth: '#806f60', cape: '#514b45', hair: '#504739', trim: '#bcb2a0' },
        mire: { cloth: '#538486', cape: '#355c62', hair: '#413c36', trim: '#a8ccbb' },
        archive: { cloth: '#6a8393', cape: '#455766', hair: '#746755', trim: '#c9d1b3' },
        ridge: { cloth: '#857d68', cape: '#586358', hair: '#5b5348', trim: '#c5b38a' },
        mine: { cloth: '#787a70', cape: '#4f5550', hair: '#54483e', trim: '#c5ab7a' },
        warlord: { cloth: '#936a63', cape: '#5c4147', hair: '#292d30', trim: '#d6b283' },
        abyss: { cloth: '#69637f', cape: '#47405e', hair: '#5c5862', trim: '#c6a5ba' },
        citadel: { cloth: '#77828d', cape: '#4b5765', hair: '#c7c2ae', trim: '#e2ce91' },
        cindermaw: { cloth: '#957866', cape: '#4c4547', hair: '#ddd0ad', trim: '#e5c381' },
        darklord: { cloth: '#957866', cape: '#4c4547', hair: '#ddd0ad', trim: '#e5c381' },
      }[e.family];
      if (!style) {
        human(e.kind === 'teacher' ? 'mage' : 'worker');
        return;
      }
      const teacher = e.kind === 'teacher',
        chemist = e.kind === 'alchemist';
      poly(
        [
          [-12, -18],
          [-18, 12],
          [0, 8],
          [16, 12],
          [12, -19],
        ],
        style.cape,
      );
      if (e.family === 'darklord') protectedSmithBody(style.cloth, skin, 1);
      else humanoid(style.cloth, skin, 1, false);
      // Joel's named women wear regional kirtles/gowns, with their own work layers.
      // Both captive and rescued scenes share this specialist painter.
      const women = {
        thorn: { inset: '#ddd3b4', hem: 17 }, // Mira: green village kirtle.
        mire: { inset: '#b8d1c5', hem: 19 }, // Sela: hooded teal travelling gown.
        archive: { inset: '#e0d7bd', hem: 18 }, // Neri: blue gown and linen apron.
        mine: { inset: '#b7b4a1', hem: 17 }, // Dara: wool work dress beneath leather.
        warlord: { inset: '#c9a58e', hem: 18 }, // Lyss: red overdress with armored shoulders.
        cindermaw: { inset: '#cdb78d', hem: 19 }, // Vera: warm work gown beneath her smith's apron.
      }[e.family];
      if (women) {
        const hem = women.hem;
        ctx.fillStyle = style.cloth;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-9, -16);
        ctx.quadraticCurveTo(-8, -6, -10, -1);
        ctx.bezierCurveTo(-12, 4, -hem + 2, 8, -hem, 13);
        ctx.quadraticCurveTo(0, 18, hem, 13);
        ctx.bezierCurveTo(hem - 2, 8, 12, 4, 10, -1);
        ctx.quadraticCurveTo(8, -6, 9, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        softPoly(
          [
            [-4, -3],
            [-10, 13],
            [0, 15],
            [10, 13],
            [4, -3],
          ],
          women.inset,
          1.8,
        );
        line(
          [
            [-8, -6],
            [8, -6],
          ],
          '#69543e',
          2.4,
        );
        oval(0, -6, 2, 2, style.trim);
        for (const side of [-1, 1]) {
          line(
            [
              [side * 10, -15],
              [side * 15, -4],
            ],
            style.cloth,
            6,
          );
          line(
            [
              [side * 12, -12],
              [side * 15, -6],
            ],
            women.inset,
            1.4,
          );
          line(
            [
              [side * 10, 4],
              [side * 13, 11],
            ],
            style.cape,
            1.2,
          );
        }
        line(
          [
            [-hem + 2, 12],
            [0, 15],
            [hem - 2, 12],
          ],
          style.trim,
          1.1,
        );
        if (e.family === 'archive') {
          softPoly(
            [
              [-6, -14],
              [6, -14],
              [5, -4],
              [10, 10],
              [-10, 10],
              [-5, -4],
            ],
            '#e0d7bd',
            1.4,
          );
          line(
            [
              [-7, -3],
              [7, -3],
            ],
            '#8a8066',
            1.1,
          );
        }
      }
      // Each service has its own headgear and a large, readable hand-held tool.
      switch (e.family) {
        case 'thorn':
          poly(
            [
              [-10, -34],
              [-9, -42],
              [0, -46],
              [10, -41],
              [10, -34],
            ],
            style.hair,
          );
          line(
            [
              [-10, -35],
              [10, -35],
            ],
            style.trim,
            2,
          );
          acceptedStaff(true);
          rect(-17, -10, 11, 17, '#b6a17a');
          break;
        case 'crypt':
          rect(-13, -18, 26, 28, '#5e5146');
          rect(-9, -10, 18, 13, '#826b51');
          line(
            [
              [-12, -17],
              [12, -17],
            ],
            style.trim,
            3,
          );
          line(
            [
              [21, -28],
              [15, 15],
            ],
            '#a38b63',
            4,
          );
          rect(14, -32, 17, 8, steel);
          poly(
            [
              [-10, -40],
              [10, -40],
              [11, -34],
              [-11, -34],
            ],
            style.hair,
          );
          break;
        case 'mire':
          poly(
            [
              [-12, -35],
              [0, -51],
              [12, -35],
            ],
            style.cape,
          );
          line(
            [
              [-10, -33],
              [10, -33],
            ],
            style.trim,
            2,
          );
          line(
            [
              [17, -34],
              [17, 15],
            ],
            '#9c8e70',
            3,
          );
          oval(17, -37, 7, 7, '#79bdc4');
          line(
            [
              [13, -39],
              [21, -39],
            ],
            '#d0e4ca',
          );
          break;
        case 'archive':
          rect(-11, -44, 22, 5, style.hair);
          rect(-15, -39, 30, 4, '#647f83');
          rect(-18, -8, 11, 17, '#9c8060');
          oval(20, -4, 7, 10, '#74afb4');
          rect(15, -15, 10, 4, style.trim);
          line(
            [
              [22, -17],
              [22, -11],
            ],
            steel,
            2,
          );
          break;
        case 'ridge':
          poly(
            [
              [-13, -33],
              [-10, -45],
              [9, -45],
              [14, -33],
            ],
            '#68695f',
          );
          line(
            [
              [-12, -33],
              [13, -33],
            ],
            style.trim,
            3,
          );
          poly(
            [
              [-14, -17],
              [0, -23],
              [14, -17],
            ],
            '#a6aa91',
          );
          marshalSpear(19, 0.9);
          break;
        case 'mine':
          rect(-14, -20, 28, 30, '#5f5a4d');
          rect(-9, -12, 18, 14, '#806d53');
          rect(-12, -42, 24, 8, '#a1a59a');
          line(
            [
              [-11, -41],
              [11, -41],
            ],
            style.trim,
            2,
          );
          smithHammer(22);
          break;
        case 'warlord':
          poly(
            [
              [-12, -41],
              [0, -47],
              [12, -41],
              [10, -31],
              [-10, -31],
            ],
            '#56575a',
          );
          poly(
            [
              [-17, -17],
              [-10, -21],
              [-5, -12],
              [-15, -9],
            ],
            steel,
          );
          poly(
            [
              [6, -15],
              [12, -22],
              [19, -14],
              [14, -9],
            ],
            steel,
          );
          runicStaff(19);
          break;
        case 'abyss':
          poly(
            [
              [-12, -39],
              [0, -49],
              [12, -39],
              [7, -33],
              [-7, -33],
            ],
            style.hair,
          );
          rect(-14, -10, 12, 18, '#765c64');
          runicStaff(18);
          break;
        case 'citadel':
          poly(
            [
              [-12, -42],
              [0, -54],
              [12, -42],
              [9, -32],
              [-9, -32],
            ],
            '#9da8ad',
          );
          line(
            [
              [-12, -37],
              [12, -37],
            ],
            style.trim,
            2,
          );
          line(
            [
              [18, -44],
              [18, 16],
            ],
            '#b7a986',
            4,
          );
          oval(18, -45, 7, 8, '#d4b66c');
          poly(
            [
              [-6, -15],
              [0, -20],
              [6, -15],
              [0, -9],
            ],
            style.trim,
          );
          break;
        case 'cindermaw':
        case 'darklord':
          rect(-16, -18, 32, 28, '#665344');
          rect(-10, -8, 20, 16, '#8c694d');
          line(
            [
              [-13, -17],
              [13, -17],
            ],
            style.trim,
            3,
          );
          poly(
            [
              [-13, -41],
              [-7, -48],
              [10, -46],
              [14, -39],
            ],
            '#e0d2b4',
          );
          smithHammer(22);
          rect(-7, -13, 14, 4, style.trim);
          break;
      }
      if (teacher) {
        line(
          [
            [-5, -16],
            [-5, -3],
          ],
          style.trim,
          1.5,
        );
        line(
          [
            [5, -16],
            [5, -3],
          ],
          style.trim,
          1.5,
        );
      } else if (chemist) {
        oval(-9, -15, 3, 3, '#9bd2cf');
        oval(0, -15, 3, 3, '#c9a6a8');
      } else {
        for (const x of [-5, 0, 5]) oval(x, -13, 1.5, 1.5, style.trim);
      }
      // Personal clothing construction complements the existing profession tools and headgear.
      switch (e.family) {
        case 'thorn':
          poly(
            [
              [-12, -17],
              [-19, -6],
              [-15, 5],
              [-8, 3],
            ],
            '#88a17a',
          );
          line(
            [
              [-15, -9],
              [-8, -6],
            ],
            style.trim,
            2,
          );
          line(
            [
              [-14, 2],
              [-8, 2],
            ],
            '#d7c6a0',
            2,
          );
          break;
        case 'crypt':
          poly(
            [
              [-12, -18],
              [-15, 9],
              [-5, 12],
              [4, 9],
              [6, -17],
            ],
            '#74604d',
          );
          rect(-12, -2, 8, 5, '#a08968');
          line(
            [
              [-9, -15],
              [-6, -3],
            ],
            '#c2ae87',
            1.5,
          );
          break;
        case 'mire':
          poly(
            [
              [-13, -18],
              [-18, -11],
              [-14, 0],
              [-8, -12],
            ],
            '#83a8a0',
          );
          line(
            [
              [-12, -11],
              [4, 2],
            ],
            style.trim,
            2,
          );
          poly(
            [
              [-6, 1],
              [-4, 12],
              [8, 12],
              [5, 1],
            ],
            '#678f89',
          );
          break;
        case 'archive':
          poly(
            [
              [-10, -14],
              [-12, 8],
              [10, 8],
              [8, -14],
            ],
            '#a6b4a5',
          );
          line(
            [
              [-9, -9],
              [9, -9],
            ],
            '#647a7b',
            2,
          );
          for (const [x, c] of [
            [-6, '#8dc6bd'],
            [1, '#b9939b'],
            [7, '#c6bd8e'],
          ]) {
            rect(x - 2, -2, 4, 6, c);
            line(
              [
                [x, -5],
                [x, -2],
              ],
              steel,
              1.5,
            );
          }
          break;
        case 'ridge':
          poly(
            [
              [-14, -17],
              [-20, -8],
              [-8, -7],
              [0, -13],
              [10, -8],
              [16, -14],
            ],
            '#a2a790',
          );
          for (const x of [-12, -5, 3, 10])
            line(
              [
                [x, -13],
                [x + 2, -8],
              ],
              '#c7c7ad',
              1.5,
            );
          break;
        case 'mine':
          poly(
            [
              [-14, -20],
              [-18, -12],
              [-12, -5],
              [-6, -12],
            ],
            '#8d9285',
          );
          rect(-9, -2, 18, 8, '#968367');
          line(
            [
              [-5, -2],
              [-5, 6],
            ],
            '#c5af88',
            1.5,
          );
          line(
            [
              [3, -2],
              [3, 6],
            ],
            '#c5af88',
            1.5,
          );
          break;
        case 'warlord':
          poly(
            [
              [-10, -5],
              [-15, 12],
              [-3, 9],
              [0, -4],
            ],
            '#b28575',
          );
          poly(
            [
              [3, -4],
              [7, 11],
              [15, 13],
              [10, -5],
            ],
            '#765351',
          );
          line(
            [
              [-8, -15],
              [7, -4],
            ],
            style.trim,
            3,
          );
          break;
        case 'abyss':
          poly(
            [
              [-11, -13],
              [-15, 10],
              [2, 12],
              [6, -11],
            ],
            '#726477',
          );
          line(
            [
              [-9, -9],
              [0, 6],
            ],
            style.trim,
            2,
          );
          poly(
            [
              [-8, -3],
              [-3, -8],
              [2, -3],
              [-3, 2],
            ],
            '#c5a4ba',
          );
          line(
            [
              [7, -8],
              [12, 8],
            ],
            '#a192a8',
            2,
          );
          break;
        case 'citadel':
          poly(
            [
              [-9, -14],
              [-12, 12],
              [0, 8],
              [11, 12],
              [8, -14],
            ],
            '#9aa5a9',
          );
          line(
            [
              [-7, -12],
              [-5, 6],
            ],
            style.trim,
            2,
          );
          line(
            [
              [6, -12],
              [7, 6],
            ],
            style.trim,
            2,
          );
          break;
        case 'cindermaw':
        case 'darklord':
          poly(
            [
              [-16, -18],
              [-21, -8],
              [-14, -1],
              [-9, -11],
            ],
            '#ada491',
          );
          poly(
            [
              [10, -17],
              [16, -12],
              [13, 10],
              [5, 12],
              [4, -14],
            ],
            '#765843',
          );
          line(
            [
              [-8, 4],
              [4, 4],
            ],
            '#d2b784',
            2,
          );
          break;
      }
      const mood = {
        thorn: 'warm',
        crypt: 'amused',
        mire: 'gentle',
        archive: 'bright',
        ridge: 'wry',
        mine: 'warm',
        warlord: 'wry',
        abyss: 'gentle',
        citadel: 'warm',
        cindermaw: 'amused',
        darklord: 'amused',
      }[e.family];
      face(
        0,
        -29,
        skin,
        1,
        ['ridge', 'citadel', 'crypt'].includes(e.family),
        mood,
        women ? '#b75c70' : null,
      );
      const hair = {
        thorn: 'curls',
        crypt: 'short',
        mire: 'braid',
        archive: 'bun',
        ridge: 'short',
        mine: 'bob',
        warlord: 'pony',
        abyss: 'short',
        citadel: 'short',
        cindermaw: 'bun',
        darklord: 'curls',
      }[e.family];
      coiffure(hair, style.hair);
      if (['crypt', 'ridge', 'citadel'].includes(e.family))
        beard(e.family === 'ridge' ? 'goatee' : 'full', style.hair);
      if (e.family === 'abyss')
        line(
          [
            [-4, -25],
            [-1, -26],
            [1, -26],
            [5, -25],
          ],
          style.hair,
          1.7,
        );
      if (e.family === 'mine') {
        line(
          [
            [-10, -37],
            [0, -39],
            [9, -37],
          ],
          '#a6b4ae',
          2,
        );
        oval(0, -39, 2, 2, '#e0c68a');
      }
      if (e.family === 'darklord') {
        oval(-5, -30, 3, 3, '#b5aa7c');
        fillOval(-5, -30, 1.6, 1.6, skin);
        line(
          [
            [-8, -30],
            [-10, -34],
          ],
          '#b5aa7c',
          0.8,
        );
        line(
          [
            [-6, -25],
            [-3, -23],
            [0, -25],
            [3, -23],
            [6, -25],
          ],
          '#c6b58e',
          2.5,
        );
      }

      // One consistent face; wrists connect the two actual hands to their tools.
      fillOval(-3, -31, 2, 2, '#eed0ad', 0.16);
      grip(-15, -1, skin);
      const hand = teacher ? { x: 19, y: -8 } : chemist ? { x: 14, y: -6 } : { x: 17, y: -5 };
      line(
        [
          [14, -5],
          [hand.x, hand.y],
        ],
        style.cloth,
        4,
      );
      grip(hand.x, hand.y, skin);
      for (const side of [-1, 1])
        line(
          [
            [side * 12, -7],
            [side * 14, -5],
          ],
          style.trim,
          0.9,
        );
      if (chemist) craftAt(16, -12, 0.55, () => bottle(0, 0, '#9fc6bb'));
      else if (!teacher) {
        line(
          [
            [-8, 0],
            [6, 0],
          ],
          '#bca57e',
          0.8,
        );
        softRect(-5, 1, 10, 6, style.cape, 1.5);
      }
    }

    function bossFinish(family) {
      switch (family) {
        case 'thorn':
          line(
            [
              [-19, -10],
              [-9, -14],
              [-2, -12],
            ],
            '#c0a378',
            2,
          );
          line(
            [
              [14, -22],
              [21, -19],
              [28, -15],
            ],
            '#d2b98b',
            1.5,
          );
          line(
            [
              [18, -9],
              [29, -8],
            ],
            '#594538',
            1.5,
          );
          eye(24, -18, '#f2d680');
          poly(
            [
              [-7, -17],
              [-4, -23],
              [0, -17],
            ],
            '#d2bc80',
          );
          break;
        case 'mire':
          for (const x of [-15, -5, 5])
            poly(
              [
                [x, -7],
                [x + 4, -10],
                [x + 7, -6],
                [x + 3, -3],
              ],
              '#9ba47b',
            );
          line(
            [
              [19, -8],
              [37, -7],
            ],
            '#b0bd89',
            1.5,
          );
          eye(25, -9, '#efcf72');
          line(
            [
              [-24, 5],
              [-36, 5],
            ],
            '#9daa76',
            2,
          );
          break;
        case 'abyss':
          line(
            [
              [-25, -37],
              [-41, -26],
              [-31, -15],
            ],
            '#aa7698',
            1.5,
          );
          line(
            [
              [30, -35],
              [43, -23],
              [32, -14],
            ],
            '#aa7698',
            1.5,
          );
          for (const y of [-19, -10, -1])
            poly(
              [
                [-4, y],
                [0, y - 3],
                [5, y],
                [0, y + 4],
              ],
              '#c29990',
            );
          eye(15, -37, '#efc690');
          line(
            [
              [1, -42],
              [9, -44],
              [16, -40],
            ],
            '#b38aab',
            1.5,
          );
          break;
        case 'crypt':
          for (const y of [-15, -10, -5])
            line(
              [
                [-7, y],
                [0, y + 2],
                [7, y],
              ],
              '#baaa91',
              1.5,
            );
          line(
            [
              [-7, -34],
              [0, -37],
              [7, -34],
            ],
            '#f4e8ca',
            1.5,
          );
          poly(
            [
              [-18, -5],
              [-15, -2],
              [-18, 2],
              [-21, -2],
            ],
            '#d6be85',
          );
          line(
            [
              [21, -31],
              [29, -32],
            ],
            '#f4e8cf',
            1.5,
          );
          break;
        case 'archive':
          line(
            [
              [-8, -25],
              [0, -42],
              [7, -25],
            ],
            '#91b1ac',
            1.5,
          );
          for (const x of [-7, 0, 7])
            line(
              [
                [x, -12],
                [x + 2, -8],
                [x, -4],
              ],
              '#b4d2c5',
              1,
            );
          line(
            [
              [-9, 3],
              [9, 3],
            ],
            '#a0b7a7',
            2,
          );
          oval(23, -29, 2, 2, '#e9d8a1');
          break;
        case 'ridge':
          rect(-6, -29, 3, 2, '#403e32');
          rect(4, -29, 3, 2, '#403e32');
          poly(
            [
              [-5, -23],
              [-4, -18],
              [-1, -23],
            ],
            bone,
          );
          poly(
            [
              [5, -23],
              [4, -18],
              [1, -23],
            ],
            bone,
          );
          poly(
            [
              [-20, -17],
              [-14, -24],
              [-7, -17],
              [-10, -10],
            ],
            '#b5aca0',
          );
          poly(
            [
              [10, -20],
              [18, -24],
              [22, -15],
              [13, -12],
            ],
            '#746758',
          );
          line(
            [
              [-9, -12],
              [10, -12],
            ],
            '#beb39b',
            2,
          );
          for (const x of [21, 29, 36]) oval(x, -29, 1.5, 1.5, '#d1c7a7');
          line(
            [
              [20, -34],
              [38, -34],
            ],
            '#bcc4b5',
            1.5,
          );
          break;
        case 'mine':
          poly(
            [
              [-18, -28],
              [-12, -33],
              [-3, -30],
              [-8, -21],
            ],
            '#bbc7b0',
          );
          poly(
            [
              [8, -30],
              [15, -32],
              [21, -21],
              [12, -24],
            ],
            '#6a7e77',
          );
          line(
            [
              [-7, -18],
              [0, -24],
              [7, -18],
            ],
            '#ffe0a0',
            1.5,
          );
          line(
            [
              [25, -16],
              [29, -8],
              [26, 0],
            ],
            '#a8bba3',
            2,
          );
          line(
            [
              [-8, -48],
              [7, -48],
            ],
            '#d2dbc3',
            2,
          );
          break;
        case 'warlord':
          // Complete Warlord kit is drawn with the shared Orc anatomy.
          break;
        case 'cindermaw':
          for (const [x, y] of [
            [-18, -12],
            [-7, -18],
            [6, -16],
            [18, -10],
          ])
            glint(x, y, '#efb071', 1.8);
          for (const side of [-1, 1])
            poly(
              [
                [side * 18, -15],
                [side * 27, -28],
                [side * 34, -18],
                [side * 24, -8],
              ],
              '#6d5360',
            );
          line(
            [
              [-14, 6],
              [0, 11],
              [14, 6],
            ],
            '#d19469',
            2,
          );
          break;
        case 'citadel':
          line(
            [
              [-8, -47],
              [-8, -42],
            ],
            '#d2ded7',
            2,
          );
          line(
            [
              [9, -47],
              [9, -42],
            ],
            '#d2ded7',
            2,
          );
          poly(
            [
              [-18, -19],
              [-11, -24],
              [-6, -17],
              [-13, -13],
            ],
            '#b3c5c2',
          );
          poly(
            [
              [9, -22],
              [18, -18],
              [14, -11],
              [7, -15],
            ],
            '#9eb4b5',
          );
          line(
            [
              [-24, -5],
              [-24, 7],
            ],
            '#d4b97b',
            2,
          );
          oval(0, -16, 2.5, 3, '#ffe0a2');
          line(
            [
              [24, -35],
              [34, -37],
            ],
            '#e1e6d2',
            2,
          );
          break;
        case 'darklord':
          poly(
            [
              [-12, -20],
              [-20, -25],
              [-21, -17],
              [-13, -11],
            ],
            '#8990a3',
          );
          poly(
            [
              [11, -20],
              [19, -25],
              [21, -16],
              [12, -11],
            ],
            '#788297',
          );
          line(
            [
              [-6, -39],
              [0, -44],
              [6, -39],
            ],
            '#b9bdc2',
            1.5,
          );
          poly(
            [
              [0, -19],
              [5, -12],
              [0, -6],
              [-5, -12],
            ],
            '#b48fbc',
          );
          poly(
            [
              [0, -16],
              [2, -12],
              [0, -9],
              [-2, -12],
            ],
            '#e3b9df',
          );
          line(
            [
              [-14, 8],
              [-9, -6],
            ],
            '#6c5b83',
            2,
          );
          line(
            [
              [10, 7],
              [13, -4],
            ],
            '#6c5b83',
            2,
          );
          eye(-5, -32, '#f0bcad');
          eye(3, -32, '#f0bcad');
          line(
            [
              [24, -38],
              [24, -20],
            ],
            '#d4d8e0',
            1.5,
          );
          break;
      }
    }
    function craftedRoof(w = 35, y = -20, top = -48, r = region) {
      const colors = ['#a76f50', '#718d78', '#7b8580', '#887365', '#626d80'];
      ctx.save();
      ctx.fillStyle = colors[r];
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      if (r === 1 || r === 3) {
        ctx.quadraticCurveTo(-w * 0.6, top + 1, 0, top);
        ctx.quadraticCurveTo(w * 0.6, top + 1, w, y);
        ctx.quadraticCurveTo(w * 0.5, y + 5, 0, y + 2);
        ctx.quadraticCurveTo(-w * 0.5, y + 5, -w, y);
      } else {
        ctx.lineTo(0, top);
        ctx.lineTo(w, y);
        ctx.lineTo(w, y + 4);
        ctx.lineTo(-w, y + 4);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.clip();
      for (let z = top + 7, i = 0; z <= y; z += r === 1 ? 4 : 7, i++) {
        line(
          [
            [-w, z],
            [w, z],
          ],
          r === 1 ? '#a7b08a' : r === 4 ? '#9195a2' : '#b5a285',
          0.8,
        );
        if (r !== 1)
          for (let x = -w + (i % 2 ? 6 : 0); x < w; x += 13)
            line(
              [
                [x, z - 6],
                [x + 1, z],
              ],
              r === 2 ? '#54675e' : '#655e51',
              0.65,
            );
      }
      if (r === 3) {
        // Replaced roof tiles show ongoing repair without boarding the roof.
        for (const [x, z] of [
          [-16, top + 14],
          [-3, top + 14],
          [-10, top + 21],
        ]) {
          softRect(x, z, 11, 5, '#a38c73', 0.7);
          line(
            [
              [x, z + 5],
              [x + 11, z + 5],
            ],
            '#62584e',
            0.65,
          );
        }
      }
      ctx.restore();
      line(
        [
          [-w, y + 3],
          [w, y + 3],
        ],
        r === 4 ? '#9c9b9e' : '#62583f',
        2,
      );
    }
    function recessedDoor(x, y, w = 17, h = 27, open = false, r = region) {
      softRect(x - w / 2 - 3, y - 3, w + 6, h + 4, r === 4 ? '#696576' : '#756b52', 1.7);
      softRect(x - w / 2, y, w, h, '#283d33', 1);
      if (!open) {
        boards(x - w / 2 + 2, y + 2, w - 4, h - 4, r === 4 ? '#596575' : '#8c7653');
        for (const z of [7, h - 8]) {
          line(
            [
              [x - w / 2 + 2, y + z],
              [x + w / 2 - 2, y + z],
            ],
            '#54685d',
            1.8,
          );
        }
        oval(x + w / 2 - 4, y + h / 2, 1.1, 1.1, '#d2bc7e');
      }
      poly(
        [
          [x - w / 2 - 5, y + h],
          [x + w / 2 + 4, y + h],
          [x + w / 2 + 7, y + h + 4],
          [x - w / 2 - 6, y + h + 4],
        ],
        '#a6a28a',
      );
    }
    // Distinct, physically mounted lamps, all centered on their actual glass.
    // These are always part of the facade; the night pass only lights the lens.
    function mountedSconce(x, y, role = 'home') {
      const refuge = role === 'refuge',
        workshop = role === 'workshop',
        stall = role === 'stall';
      const w = refuge ? 5.4 : workshop ? 4.6 : stall ? 4.2 : 3.8,
        h = refuge ? 7.2 : workshop ? 5.8 : stall ? 5.5 : 5.3;
      const iron = workshop ? '#464944' : refuge ? '#554f40' : '#51594f',
        edge = workshop ? '#898172' : refuge ? '#b6a17a' : '#8b8c77',
        glass = workshop ? '#8f8065' : refuge ? '#b19a6c' : '#96876a';
      // Mounting plate and curved support follow the front wall/wooden post.
      softRect(x - 11, y - 8, 4, 10, '#594b3b', 1);
      for (const yy of [-6, -1]) oval(x - 9, y + yy, 0.75, 0.75, '#c0a77e');
      line(
        [
          [x - 9, y - 7],
          [x - 7, y - 11],
          [x - 2, y - 11],
        ],
        iron,
        2.2,
      );
      ctx.beginPath();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1.2;
      ctx.moveTo(x - 5, y - 10.3);
      ctx.quadraticCurveTo(x + 1, y - 12, x, y - h - 2.8);
      ctx.stroke();
      // Hood, shallow bevel, protected panes and lower iron catch tray.
      softPoly(
        [
          [x - w - 1.5, y - h + 1],
          [x, y - h - 3.2],
          [x + w + 1, y - h + 1],
          [x + w + 0.5, y - h + 2.1],
          [x - w - 0.9, y - h + 2.1],
        ],
        iron,
        0.8,
      );
      line(
        [
          [x - w, y - h + 1],
          [x, y - h - 2.2],
          [x + w, y - h + 1],
        ],
        edge,
        0.85,
      );
      softPoly(
        [
          [x - w, y - h + 2],
          [x + w, y - h + 2],
          [x + w - 0.7, y + h - 1.4],
          [x - w + 0.8, y + h - 1.4],
        ],
        '#434940',
        0.9,
      );
      softPoly(
        [
          [x - w + 1.2, y - h + 3],
          [x + w - 1.2, y - h + 3],
          [x + w - 1.5, y + h - 2.1],
          [x - w + 1.5, y + h - 2.1],
        ],
        glass,
        0.65,
      );
      line(
        [
          [x, y - h + 2.6],
          [x, y + h - 1.4],
        ],
        iron,
        0.95,
      );
      line(
        [
          [x - w + 2.1, y - h + 4],
          [x - w + 2.1, y + h - 3.2],
        ],
        '#cbb990',
        0.8,
      );
      softPoly(
        [
          [x - w - 0.5, y + h - 2],
          [x + w + 0.5, y + h - 2],
          [x + w - 0.6, y + h + 0.4],
          [x - w + 0.6, y + h + 0.4],
        ],
        iron,
        0.85,
      );
      line(
        [
          [x - w + 0.6, y + h - 1.2],
          [x + w - 0.6, y + h - 1.2],
        ],
        edge,
        0.85,
      );
      if (refuge) {
        // Refuge identity: protected double hook and a welcoming brass collar.
        oval(x, y - h - 4, 1.7, 1.3, '#b69a65');
        line(
          [
            [x - w - 1, y + h],
            [x + w + 1, y + h],
          ],
          '#bbaa7a',
          1.1,
        );
      } else if (workshop) {
        // A durable hood with a soot-dark underside, not a glowing workbench.
        line(
          [
            [x - w + 1, y - h + 2.9],
            [x + w - 1, y - h + 2.9],
          ],
          '#383f3a',
          1.2,
        );
      }
    }
    function valeCrops(kitchen) {
      // Parallel furrows in the same ground projection as the roads.
      function crop(x, y, leafy, index) {
        fillOval(x, y + 1, 5, 1.5, '#423827', 0.48);
        if (leafy) {
          for (const side of [-1, 1]) {
            softPoly(
              [
                [x, y],
                [x + side * 5, y - 1],
                [x + side * 6, y - 5],
                [x + side * 2, y - 4],
              ],
              (region === 1 ? '#506c51' : '#5e843f'),
              1,
            );
          }
          oval(x, y - 3, 3.15, 3.25, index % 2 ? (region === 1 ? '#91a672' : '#92ad5e') : (region === 1 ? '#80966d' : '#819e51'));
          line(
            [
              [x - 1.8, y - 3],
              [x, y - 4.7],
              [x + 1, y - 4],
            ],
            (region === 1 ? '#b8bd8c' : '#c0cf7e'),
            0.9,
          );
        } else {
          for (const s of [-1, 0, 1]) {
            const h = 6 + ((index * 5 + s + 3) % 4),
              lean = (index % 3) - 1;
            line(
              [
                [x, y],
                [x + s * 2, y - h + 2],
                [x + s * 4 + lean, y - h],
              ],
              s ? (region === 1 ? '#587253' : '#577339') : (region === 1 ? '#92a16b' : '#92a749'),
              1.7,
            );
            fillOval(x + s * 3.6 + lean, y - h, 1.24, 2.3, s ? (region === 1 ? '#b8a078' : '#cd9e4e') : (region === 1 ? '#c5b37a' : '#e5c574'));
          }
        }
      }
      if (kitchen) {
        // Separate timber surrounds and one narrow footpath.
        for (const dx of [-25, 25]) {
          const p = [
            [dx - 22, 0],
            [dx - 5, -13],
            [dx + 22, -4],
            [dx + 5, 9],
          ];
          poly([p[0], p[3], p[2], [dx + 22, 0], [dx + 5, 13], [dx - 22, 4]], (region === 1 ? '#584932' : '#745033'));
          poly(p, (region === 1 ? '#685841' : '#795237'));
          for (let i = 0; i < 4; i++) line([p[i], p[(i + 1) % 4]], (region === 1 ? '#a68b62' : '#c39963'), 1.7);
          for (const [i, [x, y]] of [
            [-5, -6],
            [7, -2],
            [-13, 0],
            [0, 4],
          ].entries())
            crop(dx + x, y, true, i);
        }
      } else {
        const orchard = e.id === 'greenwood-orchard-6';
        const at = (u, v) => [(orchard ? 29 : 0) + u + v, (v - u) * 0.35];
        const w = orchard ? 30 : 42,
          d = 25;
        const corners = [at(-w, -d), at(w, -d), at(w, d), at(-w, d)];
        softPoly(corners, (region === 1 ? '#79674c' : '#926a43'), 3);
        for (let i = 0; i < 3; i++) {
          const v = (i - 1) * 16;
          line([at(-w + 4, v + 3), at(w - 4, v + 3)], (region === 1 ? '#4e4636' : '#60462f'), 3.3);
          line([at(-w + 4, v + 1), at(w - 4, v + 1)], (region === 1 ? '#a48b60' : '#bd8d57'), 1.6);
          for (let j = 0; j < 5; j++) {
            const [x, y] = at(((j - 2) * (w - 6)) / 2, v);
            crop(x, y, false, j + i);
            line(
              [
                [x - 3, y - 1],
                [x, y],
                [x + 3, y - 3],
              ],
              '#66823b',
              1.2,
            );
          }
        }
      }
    }
    function craftedHouse(kind = 'house') {
      const r = kind.startsWith('vale')
        ? 0
        : kind.startsWith('march')
          ? 1
          : kind.startsWith('highland')
            ? 2
            : kind.startsWith('frontier')
              ? 3
              : kind.startsWith('crown')
                ? 4
                : region;
      const workshop = /workshop|smithy|forgehouse/.test(kind),
        boat = kind === 'march-boathouse';
      // Existing west and eastern-street homes get modest occupied upper
      // rooms. No random stacks of towers, no new props or extra hot spots.
      const upperResidence = r === 4 && !workshop && crownUpperResidenceIds.has(e.id);
      const woods = ['#876849', '#7b7659', '#78725d', '#78604e', '#5d5e6b'];
      if (r === 1) {
        for (const x of [-25, -8, 9, 25]) {
          timber([x, 10], [x, 27], 5, woods[r]);
          fillOval(x, 24, 3, 4, '#426b5c', 0.25);
        }
        timber([-25, 12], [-8, 25], 3, woods[r]);
        timber([25, 12], [9, 25], 3, woods[r]);
      }
      if (r >= 2) {
        blockwork(-29, -21, 58, 36, r === 2 ? '#92988b' : r === 3 ? '#8c7d68' : '#737383', 8);
      } else {
        boards(-29, -21, 58, 36, r === 0 ? '#c2b18c' : '#a5aa8d', r === 1);
        for (const x of [-27, 0, 27]) timber([x, -21], [x, 14], 4, woods[r]);
      }
      poly(
        [
          [29, -20],
          [38, -13],
          [38, 9],
          [29, 15],
        ],
        r === 4 ? '#4d5262' : '#6d705c',
      );
      if (workshop || boat) {
        softRect(-22, -15, 44, 29, '#34463b', 1);
        timber([-24, -16], [24, -16], 5, woods[r]);
        if (boat) {
          shaped('#9e8860', () => {
            ctx.moveTo(-19, 4);
            ctx.quadraticCurveTo(0, 19, 21, 2);
            ctx.lineTo(17, -1);
            ctx.quadraticCurveTo(0, 7, -16, 0);
          });
          line(
            [
              [-17, 1],
              [0, 5],
              [18, 0],
            ],
            '#d0b681',
            1.2,
          );
          timber([0, -6], [0, 6], 2.3);
        } else {
          craftAt(-9, 7, 0.5, () => table(40));
          craftAt(16, 8, 0.55, () => rack(true));
          if (/smithy|forgehouse/.test(kind)) craftAt(-15, 6, 0.45, () => hearth(true, r === 4));
        }
      } else {
        recessedDoor(-7, -11, 18, 26, false, r);
        softRect(12, -14, 11, 13, '#5f7f75', 1);
        line(
          [
            [17.5, -13],
            [17.5, -2],
          ],
          '#c2c1a0',
          1,
        );
        line(
          [
            [13, -8],
            [22, -8],
          ],
          '#c2c1a0',
          1,
        );
      }
      if (r === 3) {
        // Occupied postwar homes: clear doorways and windows, repaired masonry.
        softRect(-25, 4, 12, 6, '#ad9b82', 1);
        line(
          [
            [-24, 7],
            [-14, 7],
          ],
          '#88745e',
          0.7,
        );
        line(
          [
            [-19, 4],
            [-19, 7],
          ],
          '#88745e',
          0.7,
        );
        if (!workshop) {
          softRect(11, -1, 14, 2, '#b7a081', 0.6);
          craftAt(18, 4, 0.22, () => rimBowl(0, 0, 8, '#8c674c', '#c39a70'));
        }
      }
      if (r === 4) {
        for (const x of [-26, 26]) {
          softRect(x - 3, -22, 6, 36, '#9095a1', 1);
          line(
            [
              [x, -19],
              [x, 10],
            ],
            '#bab7b0',
            0.8,
          );
        }
        // Shared civic/residential ceramic grammar: restrained glazes and
        // pale mineral courses unify houses without flattening the district
        // into one repeated fortress frontage. Stone walls remain unchanged.
        for (const y of [-15, 10]) {
          line([[-23, y], [-18, y]], '#c3b8b1', 1.4);
          line([[19, y], [24, y]], '#c3b8b1', 1.4);
        }
        if (workshop) {
          // A visibly serviceable craft frontage with glazed transom and
          // sound masonry, not a royal insignia or an invented new product.
          softRect(-22, -19, 44, 4, '#acaeb2', 1);
          for (const x of [-17, -7, 3, 13])
            softRect(x, -18, 7, 2.4, '#9bb9b1', 0.4);
          softRect(-23, 12, 46, 3, '#8e8d94', 1);
        } else {
          // Everyday domestic glazing and a carefully maintained sill.
          softRect(11, -14, 12, 13, '#617e86', 1);
          line([[17, -13], [17, -2]], '#b6c0b7', 1.1);
          line([[12, -7], [23, -7]], '#bac2ba', 1);
          softRect(9, -1, 16, 3, '#c2b4ab', 1);
        }
        poly(
          [
            [0, -23],
            [4, -18],
            [0, -13],
            [-4, -18],
          ],
          '#b49ab6',
        );
      }
      if (upperResidence) {
        // The original ash-stone ground floor remains visible at its real
        // door and footprint. A single glazed upper level changes the
        // neighborhood silhouette without adding another building.
        blockwork(-27, -61, 54, 41, '#82818e', 6);
        for (const x of [-18, 7]) {
          softRect(x - 1, -54, 14, 22, '#526f79', 2);
          line([[x + 6, -53], [x + 6, -33]], '#c7c9bb', 1.3);
          line([[x, -42], [x + 12, -42]], '#bfc6b7', 1.1);
          softRect(x - 3, -31, 18, 4, '#beb8b2', 1);
        }
        line([[-24, -24], [24, -24]], '#c4bcb6', 1.6);
        craftedRoof(32, -61, -84, 4);
        softPoly([[-5, -70], [0, -76], [5, -70], [0, -65]], '#a8beb9', 1);
      } else {
        craftedRoof(36, -21, -51, r);
        if (r === 4)
          poly(
            [
              [0, -40],
              [5, -34],
              [0, -28],
              [-5, -34],
            ],
            '#b49ab6',
          );
      }
      if (!boat) {
        const chimneyTop = upperResidence ? -76 : -43;
        blockwork(20, chimneyTop, 9, 23, r === 4 ? '#707782' : '#949987', 6);
        fillOval(24, chimneyTop - 1, 5, 2, '#354c41', 0.4);
      }
      if (r === 1) {
        timber([-26, 15], [28, 15], 4, woods[r]);
        for (const y of [20, 24]) timber([-13, y], [3, y], 2, woods[r]);
      }
      if (workshop) {
        timber([32, -13], [46, -13], 2.5, woods[r]);
        boards(38, -13, 11, 11, '#a58c64');
        line(
          [
            [40, -9],
            [46, -7],
          ],
          '#535f50',
          2,
        );
      }
      // Corrected Greenwood design only. The five regional house palettes
      // are not license to stamp identical hardware across every settlement.
      if (r === 0)
        mountedSconce(
          workshop ? 27 : -25,
          -12,
          workshop ? 'workshop' : e.kind === 'rest' ? 'refuge' : 'home',
        );
    }
    function craftedFence(palisade = false) {
      for (const [x, h] of [
        [-26, 28],
        [-12, 31],
        [2, 27],
        [16, 32],
        [29, 29],
      ]) {
        if (palisade)
          poly(
            [
              [x - 3, 14],
              [x - 3, 14 - h],
              [x, 8 - h],
              [x + 4, 13 - h],
              [x + 4, 14],
            ],
            '#887255',
          );
        else timber([x, 14], [x, 14 - h], 4, '#8d7754');
        line(
          [
            [x + 1, 12 - h],
            [x + 1, 11],
          ],
          '#b69e71',
          0.7,
        );
      }
      for (const y of [-10, 4]) {
        timber([-30, y], [32, y], 4, '#a48a60');
        for (const x of [-26, 2, 29]) {
          if (palisade)
            line(
              [
                [x - 3, y - 4],
                [x + 3, y + 4],
              ],
              '#c3b28a',
              1.5,
            );
          else softRect(x - 2, y - 1, 4, 3, '#65573f', 0.4);
        }
      }
    }
    function craftedSettlement(kind) {
      if (kind === 'vale-fence') {
        craftedFence();
        return true;
      }
      if (kind === 'frontier-palisade') {
        craftedFence(true);
        return true;
      }
      if (kind === 'march-boardwalk') {
        boards(-33, 1, 66, 13, '#8a8667', true);
        for (const x of [-27, 0, 27]) {
          timber([x, 13], [x, 21], 5, '#6c7054');
          timber([x, 7], [x, -7], 3, '#a59c74');
        }
        line(
          [
            [-29, -3],
            [29, -3],
          ],
          '#a6ad8b',
          2,
        );
        return true;
      }
      if (kind === 'highland-wall' || kind === 'crown-wall') {
        blockwork(-32, -10, 64, 26, kind === 'crown-wall' ? '#696674' : '#94988a', 8);
        poly(
          [
            [-35, -12],
            [30, -12],
            [36, -7],
            [-34, -7],
          ],
          kind === 'crown-wall' ? '#92919c' : '#babba2',
        );
        if (kind === 'crown-wall')
          for (const x of [-27, 27])
            poly(
              [
                [x - 4, -12],
                [x, -23],
                [x + 4, -12],
              ],
              '#8b8098',
            );
        return true;
      }
      if (
        [
          'vale-cottage',
          'vale-workshop',
          'march-stilt-house',
          'march-boathouse',
          'highland-stone-house',
          'highland-smithy',
          'frontier-patched-house',
          'frontier-workshop',
          'crown-ash-house',
          'crown-forgehouse',
        ].includes(kind)
      ) {
        craftedHouse(kind);
        return true;
      }
      return false;
    }
    function regionalServiceFooting(w = 34) {
      if (region === 1) {
        boards(-w, 9, w * 2, 7, '#8e8a6b', true);
        for (const x of [-w + 7, w - 7]) {
          timber([x, 13], [x, 25], 4, '#707357');
          timber([x, 14], [x - Math.sign(x) * 12, 24], 2.5, '#7f8969');
        }
      } else if (region === 2 || region === 4)
        blockwork(-w, 8, w * 2, 8, region === 4 ? '#656774' : '#8b9183', 8);
      else {
        timber([-w, 12], [w, 12], 4, region === 3 ? '#78614e' : '#8d754d');
        if (region === 3)
          line(
            [
              [-w + 3, 14],
              [w - 4, 14],
            ],
            '#b3a078',
            1.2,
          );
      }
    }
    function craftedService(kind) {
      if (!['quests', 'supplier', 'recruiter', 'rest', 'barracks'].includes(kind)) return false;
      if (kind === 'barracks') {
        const ground = ['#68764c', '#667b70', '#777a68', '#78634c', '#5e5968'][region];
        if (!Number.isFinite(e.progress) || e.progress >= 4) {
          fillOval(0, 10, 45, 12, ground, 0.28);
        }
        const stage = barracksVisualState(e),
          full = stage === 'full';
        if (stage === 'construction') {
          regionalServiceFooting(28);
          if (e.progress < 1) {
            craftAt(-2, 4, 0.65, () => craftedDecoration('stacked-lumber'));
            sack(19, 8, 0.65);
            for (const x of [-25, 25]) timber([x, 13], [x, -5], 3);
          } else {
            for (const x of [-23, 0, 23]) timber([x, 13], [x, -33], 5);
            timber([-25, -33], [25, -33], 5);
            for (const side of [-1, 1]) timber([side * 23, 6], [0, -31], 3);
            if (e.progress >= 2) {
              shaped(['#ad9872', '#859b80', '#95998b', '#9e8d73', '#776b86'][region], () => {
                ctx.moveTo(0, -35);
                ctx.quadraticCurveTo(-15, -16, -27, 9);
                ctx.quadraticCurveTo(-18, 12, -7, 8);
                ctx.lineTo(0, -35);
              });
              line(
                [
                  [0, -33],
                  [-23, 7],
                ],
                '#c8b990',
                1.2,
              );
            }
            if (e.progress >= 3) {
              shaped(['#bfaa80', '#9cb092', '#adb0a0', '#b29f83', '#9586a2'][region], () => {
                ctx.moveTo(0, -35);
                ctx.quadraticCurveTo(13, -18, 27, 9);
                ctx.lineTo(9, 10);
                ctx.quadraticCurveTo(5, -13, 0, -35);
              });
              line(
                [
                  [1, -32],
                  [23, 8],
                ],
                '#d9c9a1',
                1.2,
              );
            }
            for (const x of [-23, 23])
              line(
                [
                  [x - 3, -30],
                  [x + 3, -27],
                ],
                '#c6b88b',
                1.5,
              );
          }
        } else {
          regionalServiceFooting(full ? 62 : 51);
          // Preserve Basic/Full layouts and their existing footprint; the same
          // tent, bedding and supplies are tailored to each regional material.
          craftAt(full ? -32 : -20, 1, 0.8, () => tent(region === 4));
          if (full) craftAt(32, 0, 0.65, () => tent(region === 4));
          craftAt(-23, 10, 0.44, () => craftedDecoration('sleep-roll'));
          craftAt(22, 11, 0.4, () => craftedDecoration('cookfire'));
          crateBody(full ? 52 : 40, 6, 0.48);
          fillOval(full ? 57 : 40, -3.4, 4, 1, '#493f2f', 0.22);
          sack(full ? 57 : 40, -6.8, 0.45);
          craftAt(-43, -11, 0.55, () => flag(region === 4));
          if (full) {
            craftAt(0, 12, 0.56, () => ledgerDesk(true));
            craftAt(-48, 10, 0.4, () => bed());
            craftAt(12, 16, 0.6, () => stool(0, 0));
            craftAt(-59, -1, 0.45, () => lantern());
          }
          if (region === 1)
            for (const x of [-36, 35])
              line(
                [
                  [x, 16],
                  [x + 4, 21],
                ],
                '#536e5d',
                1,
              );
          if (region === 3) {
            softRect(-28, -19, 8, 6, '#baa884', 1);
            line(
              [
                [-27, -18],
                [-22, -15],
              ],
              '#716552',
              0.8,
            );
          }
          if (region === 4) {
            // Sew the regional badge onto tent cloth after removing the desk canopy.
            craftAt(full ? 32 : -20, -15, 0.65, () => {
              poly(
                [
                  [0, -5],
                  [4, 0],
                  [0, 5],
                  [-4, 0],
                ],
                '#b69fb5',
              );
              line(
                [
                  [-3, 0],
                  [0, 4],
                  [3, 0],
                ],
                '#d3bed0',
                0.7,
              );
            });
          }
        }
        return true;
      }
      if (kind === 'rest') {
        if (region === 4) {
          // Crownwatch's existing, interactable rest service: civic hall.
          // Architecture only; the original NPC, paths and save ID are intact.
          // Do not imply a verified geothermal or water connection.
          fillOval(0, 15, 48, 14, '#1e1b2a', 0.22);
          // Civic dignity comes from a visible, narrow vertical skyline,
          // not sprawling over the still-interactive quest-board frontage.
          // These glazed survey lanterns are architectural, not magic or
          // proof of a city-wide heat / water distribution system.
          for (const towerX of [-29, 29]) {
            blockwork(towerX - 11, -86, 22, 70, '#757684', 6);
            softRect(towerX - 7, -82, 14, 39, '#c1b9b5', 2);
            softRect(towerX - 5, -80, 10, 35, '#4e7580', 1.5);
            line([[towerX, -79], [towerX, -46]], '#d3d4c6', 1.2);
            for (const y of [-70, -57])
              line([[towerX - 5, y], [towerX + 5, y]], '#d3d4c6', 1.1);
            blockwork(towerX - 13, -91, 26, 7, '#c2b9b0', 4);
            softPoly(
              [[towerX - 15, -91], [towerX, -105], [towerX + 15, -91]],
              '#777183', 2,
            );
            line([[towerX - 12, -91], [towerX, -99], [towerX + 12, -91]],
              '#c9c0b0', 1.3);
          }
          // High public lantern: an ordinary glazed clerestory above the
          // hall entry. It advertises the city's craft without new lore.
          blockwork(-13, -110, 26, 60, '#a49da2', 5);
          softRect(-9, -106, 18, 37, '#4c7078', 2.4);
          for (const x of [-4, 4])
            line([[x, -102], [x, -70]], '#d4cebb', 1.1);
          line([[-9, -85], [9, -85]], '#d4cebb', 1.5);
          blockwork(-17, -112, 34, 6, '#c3b7af', 4);
          softPoly([[-19, -112], [0, -131], [19, -112]], '#666879', 2);
          line([[-15, -112], [0, -127], [15, -112]], '#d2c2aa', 1.6);
          poly([[-5, -131], [0, -137], [5, -131], [0, -126]], '#d0dbd0');
          blockwork(-39, -24, 78, 42, '#797889', 9);
          softPoly([[39, -22], [48, -15], [48, 12], [39, 17]], '#525566', 1.4);
          for (const x of [-28, 28]) {
            softRect(x - 7, -16, 14, 23, '#a9a2a5', 3);
            softRect(x - 5, -14, 10, 18, '#516d77', 2);
            line([[x - 4, -11], [x + 3, -11]], '#9db8b3', 1.2);
            line([[x, -13], [x, 4]], '#b9b2a6', 1);
            blockwork(x - 8, 7, 16, 10, '#b5afb0', 3);
          }
          softRect(-15, -18, 30, 37, '#b9b0ac', 4);
          shaped('#323d47', () => {
            ctx.moveTo(-12, 17);
            ctx.lineTo(-12, -3);
            ctx.quadraticCurveTo(-12, -18, 0, -20);
            ctx.quadraticCurveTo(12, -18, 12, -3);
            ctx.lineTo(12, 17);
          });
          softPoly([[-20, 17], [19, 17], [27, 23], [-27, 23]], '#aaa4aa', 2);
          for (const x of [-35, 35]) {
            blockwork(x - 3, -27, 6, 38, '#a9a6a9', 4);
            softRect(x - 5, -29, 10, 5, '#c5beb8', 1.6);
          }
          craftedRoof(47, -27, -63, 4);
          for (const x of [-23, 0, 23])
            line([[x - 5, -37], [x + 5, -37]], '#c2b3aa', 1.3);
          poly([[-5, -45], [0, -51], [5, -45], [0, -40]], '#b0c1b8');
          return true;
        }
        craftedHouse(
          [
            'vale-cottage',
            'march-stilt-house',
            'highland-stone-house',
            'frontier-patched-house',
            'crown-ash-house',
          ][region],
        );
        // Other regional refuges keep their previous entrance lantern rather
        // than inheriting the new Greenwood cottage sconce.
        if (region !== 0) craftAt(-27, -1, 0.5, () => lantern());
        return true;
      }
      regionalServiceFooting();
      for (const x of [-28, 28]) {
        if (region === 2 || region === 4)
          blockwork(x - 3, -31, 6, 43, region === 4 ? '#727484' : '#919989', 9);
        else timber([x, 12], [x, -31], 4, '#806d4c');
      }
      if (kind === 'quests') {
        if (region === 2 || region === 4)
          blockwork(-23, -30, 46, 32, region === 4 ? '#666476' : '#929a88', 8);
        else boards(-23, -30, 46, 32, '#8c7755');
        paper(-19, -26, 18);
        paper(3, -23, 16);
        for (const x of [-16, 7]) oval(x, -25, 1, 1, '#605e48');
        oval(11, -10, 2.5, 2.5, '#a66f62');
        timber([-26, 5], [27, 5], 5);
      } else {
        if (region === 2 || region === 4)
          blockwork(-27, -10, 54, 22, region === 4 ? '#727080' : '#929b88', 8);
        else boards(-27, -10, 54, 22, '#a38a60', true);
        timber([-28, -11], [28, -11], 4);
        if (kind === 'supplier') {
          poly(
            [
              [-27, -16],
              [27, -16],
              [29, -10],
              [-29, -10],
            ],
            '#b49b70',
          );
          restingObject(-15, -12, 7, () => rimBowl(0, -10, 8, '#a3946f', '#bbad79'));
          restingObject(5, -12, 6, () => sack(0, -5, 0.65));
          restingObject(20, -12, 3, () => bottle(0, -3.6, '#96afa0', 0.6));
          boards(-22, -26, 44, 4, '#8f7a55');
          for (const x of [-14, 0, 14]) bottle(x, -28.4, '#94a98c', 0.4);
        } else {
          craftAt(-17, -12, 0.43, () => rack());
          shield(9, -19, region === 4 ? '#78647a' : '#8b8d69');
          line(
            [
              [18, -27],
              [18, -6],
            ],
            '#bdab7d',
            2,
          );
          paper(10, -9, 14);
        }
      }
      craftedRoof(34, -31, -48, region);
      // The hook physically hangs from the pre-existing right stall post.
      // Greenwood gets a refined sconce. Other regions retain their older
      // sheltered lantern rather than losing the once-implied service light.
      if (region === 0) mountedSconce(29, -20, 'stall');
      else craftAt(29, -20, 0.48, () => lantern(0, 0));
      if (region === 4)
        poly(
          [
            [0, -43],
            [4, -38],
            [0, -33],
            [-4, -38],
          ],
          '#b69bbb',
        );
      return true;
    }
    // The Forest Crypt is being absorbed into an unfinished winter residence.
    // One bounded static facade: original stone heart, occupied timber additions,
    // and visible roof framing. No new collision, gameplay state or animation.
    function winterEstateGateway() {
      fillOval(0, 17, 103, 14, '#2b4034', 0.22);
      // A broad, finished-to-the-door forecourt connects the old burial entry
      // to the newer household wings and the existing freight road.
      poly([[-97, 14], [95, 14], [108, 23], [-107, 23]], '#948f79');
      for (const y of [17, 21])
        line([[-87, y], [89, y]], '#b4ae91', 1);
      // The left wing is already weather-tight: re-used cool stone at the
      // footing, fresh cladding and a properly glazed residential window.
      blockwork(-97, -42, 56, 58, '#92988a', 9);
      boards(-91, -37, 43, 48, '#8c7556', true);
      timber([-91, -41], [-91, 13], 3);
      timber([-47, -42], [-47, 13], 3);
      // The old crypt remains recognizable in the middle, not as the
      // silhouette of the whole structure.
      blockwork(-43, -66, 86, 83, '#8a9486', 8);
      for (const x of [-37, 37])
        line([[x, -59], [x, 13]], '#c1bea4', 2);
      // New residential wing: one cladded bay, with its outer roof and
      // carpenter's framing intentionally unfinished.
      blockwork(43, -45, 50, 62, '#8e9584', 9);
      boards(47, -38, 43, 54, '#967955', true);
      poly([[93, -44], [107, -54], [107, 8], [93, 17]], '#686e60');
      for (const x of [-70, 68]) {
        softRect(x - 11, -33, 22, 27, '#594d3d', 2);
        softRect(x - 8, -30, 16, 21, '#d1b781', 1);
        line([[x, -30], [x, -9]], '#765b43', 1.5);
        line([[x - 8, -20], [x + 8, -20]], '#765b43', 1.5);
        // House shutters, not bars or funerary tracery.
        timber([x - 12, -30], [x - 12, -7], 2, '#a18b63');
        timber([x + 12, -30], [x + 12, -7], 2, '#a18b63');
      }
      recessedDoor(0, -38, 39, 52, true);
      // Keep the original crypt arch as an inset historical feature.
      shaped('#a4a996', () => {
        ctx.moveTo(-27, -39);
        ctx.quadraticCurveTo(-28, -73, 0, -78);
        ctx.quadraticCurveTo(28, -73, 27, -39);
        ctx.lineTo(19, -39);
        ctx.quadraticCurveTo(20, -63, 0, -66);
        ctx.quadraticCurveTo(-20, -63, -19, -39);
      });
      // Opening remains dark and accessible after the old stone surround.
      softRect(-19, -38, 38, 50, '#263a32', 0.8);
      for (const x of [-23, -11, 0, 11, 23])
        line([[x, -67 + Math.abs(x) * 0.35], [x * 0.82, -55 + Math.abs(x) * 0.32]], '#65766b', 0.8);
      skull(0, -68, 3.2); // subdued retained keystone; no new burial symbolism
      poly([[-28, 14], [28, 14], [38, 21], [-38, 21]], '#c0b69b');
      line([[-34, 22], [35, 22]], '#797d6b', 2);
      // One calm, symmetrical slate hip roof sits squarely over the old
      // masonry heart. A flat short upper ridge and matching eaves avoid
      // twisted projected planes reaching into the adjacent wings.
      poly([[-101, -43], [-82, -69], [-59, -69], [-40, -43]], '#707361');
      line([[-99, -43], [-82, -67], [-59, -67]], '#b3a487', 1.3);
      const roofHalfEave = 54,
        roofHalfRidge = 23,
        roofEaveY = -64,
        roofRidgeY = -101;
      poly([
        [-roofHalfEave, roofEaveY],
        [-roofHalfRidge, roofRidgeY],
        [roofHalfRidge, roofRidgeY],
        [roofHalfEave, roofEaveY],
      ], '#707a70');
      // Symmetrical front fascia hides the original flat stone-wall top.
      poly([
        [-roofHalfEave, roofEaveY],
        [roofHalfEave, roofEaveY],
        [roofHalfEave, roofEaveY + 5],
        [-roofHalfEave, roofEaveY + 5],
      ], '#526358');
      line([
        [-roofHalfEave, roofEaveY],
        [-roofHalfRidge, roofRidgeY],
        [roofHalfRidge, roofRidgeY],
        [roofHalfEave, roofEaveY],
      ], '#b8b7a8', 1.8);
      line([[-roofHalfEave, roofEaveY + 5], [roofHalfEave, roofEaveY + 5]],
        '#929a8e', 1.2);
      for (const y of [-73, -82, -91]) {
        const half = roofHalfEave -
          (roofHalfEave - roofHalfRidge) * ((roofEaveY - y) / (roofEaveY - roofRidgeY));
        line([[-half + 7, y], [half - 7, y]], '#869188', 0.8);
      }
      // The eastern addition stays visibly under construction: a centered
      // front roof frame, not an asymmetric extra closed roof volume.
      poly([[45, -48], [70, -75], [96, -48], [96, -44], [45, -44]], '#796a52');
      timber([46, -49], [70, -75], 3, '#a78c66');
      timber([70, -75], [95, -49], 3, '#a78c66');
      timber([54, -54], [54, 17], 3, '#ad936d');
      timber([93, -51], [93, 18], 3, '#ad936d');
      timber([54, -52], [94, -52], 3, '#ad936d');
      timber([70, -74], [70, -52], 2, '#c6aa7d');
      // A small maintained sill and a partly prepared wing tell the story
      // without covering the approach with unrelated stacks of loot.
      poly([[49, 13], [94, 13], [99, 19], [45, 19]], '#a7a38d');
      line([[47, -3], [89, -3]], '#b9a07c', 1);
    }
    function orchardCellar(older) {
      oval(0, 15, 47, 12, '#273a2d66');
      shaped(older ? '#625e48' : '#62734a', () => {
        ctx.moveTo(-46, 13);
        ctx.quadraticCurveTo(-44, -10, -33, -24);
        ctx.quadraticCurveTo(-23, -45, 14, -42);
        ctx.quadraticCurveTo(37, -35, 47, 12);
      });
      shaped(older ? '#7b8058' : '#82915c', () => {
        ctx.moveTo(-43, -3);
        ctx.quadraticCurveTo(-30, -44, 6, -44);
        ctx.quadraticCurveTo(36, -43, 43, -2);
        ctx.quadraticCurveTo(25, -18, 9, -18);
        ctx.quadraticCurveTo(-20, -18, -43, -3);
      });
      if (!older) {
        // A living turf cap with trailing sod and small stones in the retaining banks.
        for (const sign of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const x = sign * (32 + j * 3), y = 8 - (j % 2) * 4;
            softPoly([[x - 3, y], [x - 2, y - 4], [x + 2, y - 5], [x + 3, y]],
              j % 2 ? '#96926e' : '#77785a', 0.7);
          }
          for (let j = 0; j < 8; j++) {
            const x = sign * (8 + j * 4), y = -40 + j * 2 + j * j * 0.27;
            line([[x - 2, y], [x, y - 1], [x + 2, y + 1]], '#b0b66e', 1.1);
            line([[x, y + 1], [x - sign * 2, y + 3]], '#586737', 1);
          }
        }
      }
      const masonry = older ? ['#827a64', '#aaa087', '#918c74'] : ['#b2ad8d', '#c1b595', '#9f9d83'];
      for (const side of [-1, 1])
        for (let row = 0; row < 3; row++) {
          const x = side < 0 ? -30 : 18;
          softRect(x, -11 + row * 8, 12, 8, masonry[(row + (side > 0 ? 1 : 0)) % 3], 1.4);
          line([[x + 2, -9 + row * 8], [x + 10, -9 + row * 8]], '#cec09a', 0.7);
        }
      // Individual wedge stones follow the vault, with the raised keystone at the crown.
      const arch = (rx, ry, angle) => [Math.cos(angle) * rx, -10 - Math.sin(angle) * ry];
      for (let stone = 0; stone < 9; stone++) {
        const a = stone * Math.PI / 9, b = (stone + 1) * Math.PI / 9;
        softPoly([arch(30, 27, a), arch(30, 27, b), arch(18, 16, b), arch(18, 16, a)],
          masonry[stone % 3], 1);
      }
      softPoly([[-5, -38], [5, -38], [4, -25], [-4, -25]], '#b8ad87', 1);
      recessedDoor(0, -19, 35, 30, older);
      for (const y of [-11, 3]) {
        timber([-14, y], [14, y], 1.8, older ? '#4f4b40' : '#67563b');
        for (const x of [-10, 10]) oval(x, y, 0.9, 0.9, '#c6b28b');
      }
      for (const [y, width] of [[11, 20], [16, 23]]) {
        softPoly([[-width, y], [width, y], [width + 2, y + 4], [-width - 2, y + 4]],
          older ? '#807b66' : '#a79c7d', 1);
        line([[-width + 2, y + 1], [width - 2, y + 1]], '#c8b99a', 0.8);
      }
      if (older) {
        rockPiece(-33, 13, 9, 12);
        rockPiece(34, 14, 10, 13);
        foliage(-28, -22, 8, 4, '#5a6b49');
        foliage(24, -28, 8, 4, '#586a48');
        line([[-25, -29], [-28, -21], [-34, -17]], '#756246', 1.5);
      } else {
        softRect(-7, -44, 14, 7, '#514e3c', 1);
        for (const x of [-4, 0, 4]) line([[x, -43], [x, -39]], '#a38d5d', 1.1);
        for (const x of [-36, -29, 31, 39]) {
          const y = -30 + (Math.abs(x) - 28) * 1.75;
          line([[x - 3, y - 4], [x, y], [x + 2, y - 5]], '#a4af66', 1.6);
        }
        line([[-13, -15], [12, -15]], '#b69b66', 0.9);
        line([[12, -7], [12, 0]], '#473b2b', 2.4);
        oval(12, -2, 2.1, 2.4, '#c0a15c');
        oval(12, -2, 0.7, 0.9, '#473b2b');
        craftAt(36, 14, 0.4, () => crateBody(0, -7));
      }
    }
    function carvedGateway(family) {
      const side = R.sideDungeons?.find((d) => d.id === family),
        theme = side?.theme;
      const crypt = family === 'crypt',
        archive = family === 'archive',
        mine = family === 'mine',
        military = family === 'abyss' || family === 'citadel';
      if (!side && !crypt && !archive && !mine && !military) return false;
      if (crypt) {
        // Interior exits stay ordinary doors; do not duplicate the estate indoors.
        if (e.kind === 'exit') return false;
        winterEstateGateway();
        return true;
      }
      if (family === 'abyss') {
        for (const side of [-1, 1]) {
          shaped('#5b4a50', () => {
            ctx.moveTo(side * 28, 14);
            ctx.lineTo(side * 42, 14);
            ctx.lineTo(side * 40, -47);
            ctx.lineTo(side * 34, -73);
            ctx.lineTo(side * 28, -43);
          });
          for (const y of [-35, -21, -7, 7])
            line(
              [
                [side * 30, y],
                [side * 40, y],
              ],
              '#947b7b',
              0.8,
            );
          line(
            [
              [side * 33, -48],
              [side * 33, -22],
            ],
            '#bc917a',
            1.1,
          );
        }
        softRect(-25, -32, 50, 46, '#263c33', 1);
        poly(
          [
            [-29, -35],
            [-20, -49],
            [-9, -44],
            [0, -53],
            [10, -44],
            [21, -49],
            [29, -35],
            [23, -29],
            [-23, -29],
          ],
          '#93716c',
        );
        line(
          [
            [-24, -35],
            [-16, -42],
            [0, -38],
            [16, -42],
            [24, -35],
          ],
          '#c5a088',
          1.2,
        );
        for (const x of [-17, -8, 0, 8, 17]) {
          line(
            [
              [x, -28],
              [x, 13],
            ],
            '#9aaba1',
            2,
          );
          softPoly(
            [
              [x - 3, -26],
              [x, -31],
              [x + 3, -26],
              [x, -23],
            ],
            '#738a80',
            0.6,
          );
        }
        for (const y of [14, 18])
          poly(
            [
              [-29, y],
              [29, y],
              [32, y + 3],
              [-32, y + 3],
            ],
            '#9b9984',
          );
        oval(0, -44, 3, 4, '#bfa172');
        return true;
      }
      const dark = military || theme === 'foundry',
        stone = dark ? '#6a6878' : archive ? '#85968a' : '#939b86';
      if (theme === 'cellar') {
        orchardCellar(true);
        return true;
      }
      if (mine) {
        shaped('#7f8976', () => {
          ctx.moveTo(-36, 14);
          ctx.lineTo(-33, -12);
          ctx.quadraticCurveTo(-28, -36, -5, -38);
          ctx.quadraticCurveTo(20, -43, 34, -17);
          ctx.lineTo(38, 14);
        });
        shaped('#293e33', () => {
          ctx.moveTo(-23, 14);
          ctx.lineTo(-24, -10);
          ctx.quadraticCurveTo(-21, -29, 0, -28);
          ctx.quadraticCurveTo(22, -31, 25, -10);
          ctx.lineTo(25, 14);
        });
        for (const x of [-24, 24]) timber([x, 15], [x, -24], 7);
        timber([-29, -25], [29, -25], 8);
        for (const side of [-1, 1]) timber([side * 24, -12], [side * 13, -24], 4);
        craftAt(0, 13, 0.65, () => {
          ctx.transform(0.85, 0.25, -0.85, 0.25, 0, 0);
          craftedDecoration('rail');
        });
      } else if (theme === 'flooded') {
        // Drowned Watchhouse. A flooded stone guardroom with an open
        // observation gallery above the tide mark, facing the pond road.
        fillOval(0, 16, 43, 8, '#25312d', 0.4);
        blockwork(-31, -27, 62, 41, '#838e7d', 8);
        softRect(-31, 5, 62, 9, '#536e62', 0.8);
        line([[-30,7],[30,7]],'#80927b',.9);
        for (const x of [-30,30]) timber([x,-56],[x,-34],3,'#64553f');
        for (const side of [-1, 1]) {
          const x = side * 24;
          softRect(x - 2, -19, 5, 13, '#263932', 1);
          timber([x, -29], [side * 14, -13], 4, '#705638');
          timber([x, -58], [x, -29], 5);
          timber([x, -45], [side * 12, -57], 3);
          timber([side * 32, 14], [side * 32, -28], 4, '#675842');
        }
        softRect(-38,-36,76,8,'#846944',1.3);
        line([[-37,-35],[37,-35]],'#c4a77c',1);
        line([[-37,-29],[37,-29]],'#594731',1.1);
        for(let x=-35;x<=35;x+=10)timber([x,-34],[x,-44],2);
        timber([-37,-44],[37,-44],3,'#a28b60');
        poly([[-39,-55],[-16,-69],[17,-69],[39,-55]],'#52695f');
        for(let j=1;j<3;j++){
          const w=16+j*7,y=-69+j*4.6;
          line([[-w,y],[w,y]],'#324d46',.85);
          line([[-w,y+.8],[w,y+.8]],'#748c79',.65);
        }
        for(let d of [-1,1])line([[d*15,-68],[d*26,-55]],'#91a38b',1);
        timber([-16,-69],[16,-69],2,'#857456');
        timber([-38,-54],[38,-54],3);
        timber([-12,-68],[-12,-86],3,'#806649');
        ctx.save();ctx.translate(-11,-68);ctx.scale(.72,.72);
        poly([[0,-25],[31,-23],[25,-14],[30,-5],[0,-7]],'#624a65');
        art_insignia.profile(ctx,13,-15,.95);ctx.restore();
        recessedDoor(0, -19, 21, 32, true, 1);
        for (let i=0; i<3; i++) softRect(-14-i*2,11+i*3,28+i*4,3,'#987e59',.9);
        for (const x of [-29, 28]) line([[x-8,15],[x+2,17],[x+9,15]], '#8daf9d', 1.4);
      } else {
        const w = military ? 43 : 34,
          top = military ? -46 : -35;
        blockwork(-w, top, 2 * w, 50 - (military ? 0 : 10), stone, 8);
        if (archive) {
          for (const x of [-29, 29]) {
            blockwork(x - 5, -40, 10, 53, '#9aab9b', 10);
            softRect(x - 7, -43, 14, 5, '#b9c2a9', 1);
          }
          blockwork(-37, -43, 74, 8, '#a4b4a1', 8);
        }
        recessedDoor(0, -24, military ? 40 : 34, 38, true, dark ? 4 : 0);
        if (family === 'citadel')
          poly(
            [
              [-38, -45],
              [0, -65],
              [38, -45],
            ],
            '#79788a',
          );
        if (military) {
          for (const side of [-1, 1]) {
            blockwork(side * w - 7, -52, 14, 66, stone, 9);
            poly(
              [
                [side * w - 10, -52],
                [side * w, -70],
                [side * w + 10, -52],
              ],
              '#8d819a',
            );
          }
          for (const x of [-14, -7, 0, 7, 14])
            line(
              [
                [x, -22],
                [x, 12],
              ],
              '#899990',
              2,
            );
          poly(
            [
              [0, -45],
              [6, -37],
              [0, -29],
              [-6, -37],
            ],
            '#ad94b6',
          );
        }
        if (theme === 'keep') {
          for (const x of [-27, -6, 18]) blockwork(x, -43, 10, 10, '#9a9e88', 7);
          timber([-28, -10], [-15, 12], 4);
          craftAt(21, -30, 0.45, () => flag());
          rockPiece(-25, 13, 10, 10);
          line(
            [
              [14, -31],
              [19, -20],
              [13, -9],
            ],
            '#526c5e',
            1.5,
          );
        }
        if (theme === 'shrine') {
          poly(
            [
              [-38, -35],
              [-10, -50],
              [3, -43],
              [12, -49],
              [36, -35],
            ],
            '#9c9382',
          );
          line(
            [
              [-15, -31],
              [-7, -25],
              [-12, -19],
            ],
            '#6b6557',
            1.3,
          );
          poly(
            [
              [0, -36],
              [5, -30],
              [0, -24],
              [-5, -30],
            ],
            '#bc9d79',
          );
        }
        if (theme === 'shrine') craftAt(27, -9, 0.55, () => flag());
        if (theme === 'foundry') {
          blockwork(22, -58, 10, 32, '#737c77', 7);
          fillOval(26, -58, 6, 2, '#2b4136', 0.4);
          timber([-32, -31], [32, -31], 6, '#777263');
          craftedRoof(36, -33, -43, 3);
        }
        if (archive) fillOval(0, 11, 34, 4, '#638c79', 0.22);
      }
      if (!mine)
        for (const y of [14, 18])
          poly(
            [
              [-25, y],
              [25, y],
              [28, y + 3],
              [-28, y + 3],
            ],
            '#a2a38a',
          );
      return true;
    }
    function craftedResidence(boss) {
      if (boss === 'crown') return false; // The unconfirmed fallback remains protected.
      if (boss === 'cindermaw') {
        craftedDecoration('cindermaw-ash-den');
        rockPiece(-30, 7, 12, 22, true);
        rockPiece(29, 9, 12, 18, true);
        return true;
      }
      if (boss === 'thorn') {
        // Old agricultural loading hall adapted to secure reclamation work.
        softPoly(
          [
            [-49, 0],
            [23, 15],
            [66, 0],
            [-6, -15],
          ],
          '#78735e',
        );
        softPoly(
          [
            [-46, -48],
            [22, -34],
            [22, 12],
            [-46, -2],
          ],
          '#957654',
        );
        softPoly(
          [
            [22, -34],
            [62, -48],
            [62, -1],
            [22, 12],
          ],
          '#66513d',
        );
        softPoly(
          [
            [-46, -48],
            [-12, -79],
            [22, -34],
          ],
          '#9c7c56',
        );
        // Properly joined agricultural roof. The far slope is hidden by the gable.
        const roofFrontLeft = [-52, -52],
          roofFrontRidge = [-12, -79],
          roofFrontRight = [29, -39],
          roofRearRidge = [30, -95],
          roofRearRight = [71, -55];
        softPoly(
          [roofFrontRidge, roofFrontRight, roofRearRight, roofRearRidge],
          '#604735',
        );
        softPoly([roofFrontLeft, roofFrontRidge, [-12, -76], [-46, -46]], '#503b2b', 0.6);
        line([[-45, -48], [22, -34]], '#493928', 3);
        line([[-44, -47], [21, -33]], '#c29a68', 1);
        // Seal the small eave overhang to the existing storehouse walls,
        // instead of exposing a green background wedge at the roof junction.
        softPoly([roofFrontRight, roofRearRight, [62, -48], [22, -34]], '#493a2c');
        softPoly([roofFrontRidge, roofFrontRight, [22, -34], [-12, -75]], '#493a2c');
        // A single narrow fascia, without a second bulky or fractured
        // roof below the actual eaves.
        line([roofFrontLeft, roofFrontRidge, roofFrontRight], '#b5986e', 2.4);
        line([roofFrontRidge, roofRearRidge], '#b5986e', 2);

        line([roofFrontRight, roofRearRight], '#a78a66', 1.5);
        GreenwoodLandscape.drawRoofCourses(line, roofFrontRidge, roofFrontRight,
          roofRearRidge, roofRearRight, '#43372f', '#9b7655');

        // Braced timber bays on a low masonry footing.
        softPoly([[-46, -8], [22, 6], [62, -8], [62, -1], [22, 12], [-46, -2]],
          '#88816c', 1);
        for (const x of [-40, -32, 13, 20])
          line([[x, -45 + (x + 46) * 0.2], [x, -5 + (x + 46) * 0.2]], '#6c513b', 2);
        for (const x of [28, 43, 56])
          line([[x, -34 - (x - 22) * 0.33], [x, 9 - (x - 22) * 0.33]], '#493a2e', 2);
        timber([25, -31], [41, 1], 2.5, '#846347');
        timber([59, -43], [45, 1], 2.5, '#846347');
        // Loading doors remain visible beneath added iron straps and lock.
        softPoly([[-29, -37], [8, -30], [8, 8], [-29, 1]], '#554333', 1);
        for (const x of [-24, -17, -10, -3, 4])
          line([[x, -34 + (x + 24) * 0.19], [x, 1 + (x + 24) * 0.19]], '#8c6949', 1.2);
        line([[-11, -33], [-11, 4]], '#332d26', 1.8);
        for (const y of [-30, -10])
          line(
            [
              [-28, y],
              [7, y + 6],
            ],
            '#323833',
            3,
          );
        softRect(-4, -15, 7, 9, '#a08b57', 1);
        line([[-31, -37], [10, -29]], '#392d22', 3);
        line([[-31, -39], [10, -31]], '#c29b68', 1.6);
        for (const y of [-30, -10])
          for (const x of [-26, -15, -7, 5])
            oval(x, y + (x + 28) * 0.17, 0.85, 0.85, '#c5ad79');
        oval(-0.5, -11, 1, 1.4, '#392f26');
        softRect(-19, -65, 16, 13, '#70543b', 1);
        softRect(-17, -63, 12, 9, '#332e28', 1);
        for (const x of [-14, -10, -6]) line([[x, -63], [x, -54]], '#a88456', 1.1);
        for (const y of [-30, -23, -16])
          line(
            [
              [36, y],
              [52, y - 5],
            ],
            '#302e29',
            2,
          );
        mountedSconce(-35,-18,'workshop');
        // A shallow former loading apron starts at the sill, outside the door.
        softPoly([[-32, 1], [11, 10], [-8, 19], [-51, 10]], '#86765d', 1);
        for (let j = 0; j < 4; j++) {
          const x = -32 - j * 4.75, y = 1 + j * 2.25;
          line([[x, y], [x + 43, y + 9]], '#544636', 1);
          line([[x, y + 0.8], [x + 43, y + 9.8]], '#bf9b69', 0.65);
        }
        // No oversized loose pallet/mat painted into the same tiny apron.
        // Keep the actual exterior yard props; do not duplicate them on the
        // entrance apron where they crowd the loading threshold.
        return true;
      }
      const key =
        boss === 'thorn'
          ? 'vale-cottage'
          : boss === 'mire'
            ? 'march-stilt-house'
            : boss === 'ridge'
              ? 'highland-stone-house'
              : null;
      if (!key) return false;
      craftedHouse(key);
      // A broad recessed Treasury threshold fits the creature's body.
      recessedDoor(0, -15, 34, 30, true, boss === 'ridge' ? 2 : boss === 'mire' ? 1 : 0);
      if (boss === 'thorn') {
        for (const x of [-18, -7, 6, 18]) foliage(x, -27, 6, 7, '#6d8656');
      }
      if (boss === 'ridge') {
        for (const side of [-1, 1])
          shaped(bone, () => {
            ctx.moveTo(side * 17, -30);
            ctx.quadraticCurveTo(side * 26, -33, side * 24, -44);
            ctx.quadraticCurveTo(side * 33, -29, side * 20, -26);
          });
      }
      if (boss === 'thorn')
        for (const x of [-4, 4])
          shaped(
            bone,
            () => {
              ctx.moveTo(x - 2, -37);
              ctx.quadraticCurveTo(x + 3, -38, x, -29);
              ctx.quadraticCurveTo(x - 1, -33, x - 2, -37);
            },
            0.6,
          );
      if (boss === 'mire')
        for (const x of [-12, 0, 12])
          softPoly(
            [
              [x - 4, -32],
              [x, -41],
              [x + 5, -32],
            ],
            '#8d9e79',
            1.2,
          );
      return true;
    }
    function craftedLandmark(id = e.id) {
      switch (id) {
        case 'orchard':
          for (const [x, sc] of [
            [-22, 0.65],
            [1, 0.8],
            [24, 0.62],
          ])
            craftAt(x, 4, sc * .87, () => greenPlant(ctx,0,0,'orchard-'+x,'sapling'));
          timber([-34, 14], [34, 14], 2);
          break;
        case 'den-ruins':
          blockwork(-27, -19, 16, 34, '#8d9482');
          blockwork(12, -29, 16, 44, '#7e8a7d');
          timber([-23, -18], [-7, -27], 4);
          timber([10, -26], [25, -17], 4);
          rockPiece(-1, 11, 12, 7);
          break;
        case 'mill-pond':
          // The water is painted and collided by terrain, once. This is the
          // dry loading/inspection bank beside the actual mill building.
          timber([-21, 9], [24, 9], 4);
          for (const x of [-17, 0, 19]) timber([x, 9], [x - 3, 20], 3);
          craftAt(-20, 0, 0.4, () => grassTuft(0, 4, true));
          break;
        case 'night-site':
          pool();
          craftAt(18, -2, 0.6, () => lantern());
          break;
        case 'cache':
          // Scornfang's Crypt-side freight station, not a loot/tribute chest.
          // Reuse existing material primitives without creating a new sprite.
          boards(-33, 7, 66, 12, '#806145', true);
          timber([-29, 11], [-29, -27], 4);
          timber([29, 11], [29, -27], 4);
          softPoly(
            [
              [-34, -26],
              [-26, -39],
              [24, -39],
              [35, -26],
            ],
            '#6e745c',
            1,
          );
          timber([-34, -26], [35, -26], 2);
          craftAt(-16, 2, 0.58, () => craftedDecoration('supply-stack'));
          craftAt(11, 3, 0.6, () => craftedDecoration('crate'));
          paper(23, -9, 9);
          break;
        case 'wagon':
        case 'convoy':
          cartBody(e.id === 'convoy');
          shaped('#c5b58e', () => {
            ctx.moveTo(-28, -15);
            ctx.bezierCurveTo(-31, -39, 26, -44, 29, -15);
            ctx.lineTo(23, -11);
            ctx.quadraticCurveTo(0, -8, -26, -12);
          });
          for (const x of [-18, 0, 18])
            line(
              [
                [x, -31],
                [x + 3, -14],
              ],
              '#968765',
              1.4,
            );
          if (e.id === 'convoy') {
            sack(23, -15, 0.6);
            paper(25, -13, 8);
            timber([28, -5], [48, 4], 4);
          }
          break;
        case 'watch':
          craftedDecoration('watchpost');
          break;
        case 'dock':
          pool();
          boards(-28, 0, 56, 10, '#8b8a69', true);
          for (const x of [-26, 25]) craftAt(x, 0, 0.6, () => craftedDecoration('dock-post'));
          line(
            [
              [-24, -2],
              [25, -2],
            ],
            '#b9b696',
            1.3,
          );
          break;
        case 'lookout':
          rockPiece(0, 10, 33, 21);
          craftAt(1, -4, 0.8, () => flag());
          break;
        case 'ore':
          craftAt(-12, 7, 0.7, () => craftedDecoration('silver-ore-face'));
          craftAt(17, 10, 0.6, () => craftedDecoration('copper-ore-face'));
          break;
        case 'tower':
          blockwork(-23, -42, 46, 57, '#8e9789', 9);
          for (const x of [-26, -7, 14]) blockwork(x, -49, 12, 12, '#a2aa96', 6);
          recessedDoor(0, -26, 13, 19, true);
          blockwork(-27, 12, 54, 7, '#a6ad97', 7);
          break;
        case 'shrine':
          blockwork(-26, -24, 52, 39, '#969e89', 8);
          recessedDoor(0, -20, 22, 32, true);
          craftedRoof(32, -25, -44, 2);
          poly(
            [
              [0, -18],
              [6, -10],
              [0, -3],
              [-6, -10],
            ],
            '#b9aa7e',
          );
          softRect(-8, -20, 16, 26, '#75836c', 1);
          line(
            [
              [-4, -18],
              [5, -12],
              [-3, -4],
            ],
            '#3e594e',
            3,
          );
          line(
            [
              [-4, -18],
              [5, -12],
              [-3, -4],
            ],
            '#c8ae88',
            1.1,
          );
          break;
        case 'overlook':
          rockPiece(-14, 8, 22, 18);
          rockPiece(18, 10, 20, 15);
          for (const x of [-25, 25]) timber([x, 10], [x, -9], 4);
          timber([-28, -6], [28, -6], 4);
          break;
        case 'checkpoint':
          craftedDecoration('crown-fortress-checkpoint');
          break;
        case 'foundry':
          // Keep the doorway at the existing interaction marker. Match the
          // working yard's dressed basalt, fired trim and capped exhausts.
          blockwork(-41, -28, 82, 45, '#69646e', 7);
          craftedRoof(47, -28, -50, 2);
          for (const x of [-33, 28]) {
            blockwork(x, -48, 11, 60, '#7e7580', 7);
            softRect(x - 2, -50, 15, 6, '#aaa0a3', 1.4);
            oval(x + 5, -51, 5, 2.2, '#363039');
          }
          recessedDoor(0, -25, 26, 39, true);
          softRect(-16, 12, 32, 4, '#a08c7f', 1);
          for (const x of [-21, 21]) {
            softRect(x - 3, -19, 6, 12, '#332e38', 1);
            line([[x, -17], [x, -10]], '#c28c64', 1.5);
          }
          break;
        case 'shelf':
          rockPiece(0, 11, 33, 19, true);
          craftAt(0, 0, 0.85, () => craftedDecoration('crystal-cluster'));
          break;
        case 'siege':
          craftAt(-8, 0, 0.8, () => tent(true));
          crateBody(24, 9, 0.6);
          craftAt(-29, -12, 0.6, () => flag(true));
          break;
        case 'fortress-gate':
          carvedGateway('citadel');
          break;
        case 'goblin-camp':
          craftAt(-20, 6, 0.65, () => tent());
          craftAt(22, 4, 0.6, () => tent());
          craftAt(1, 10, 0.4, () => craftedDecoration('cookfire'));
          sack(-30, 10, 0.4);
          break;
        case 'mire-nests':
          if (region === 1) marches.draw(ctx, e, { x: 0, y: -8 });
          else {
            pool();
            nest(-10, 3, 0.6, true);
            nest(10, 5, 0.55, true);
          }
          for (const [index, [x, y]] of [
            [-8, 3],
            [9, 4],
          ].entries())
            ambientAt(x, y, 0.19, index, () => crocodile('#849774'));
          craftAt(23, 2, 0.4, () => grassTuft(0, 4, true));
          break;
        case 'wolf-den':
          if (region === 2) {
            packDen();
            break;
          }
          craftedDecoration('cindermaw-ash-den');
          craftAt(-21, -10, 0.5, () => tree());
          break;
        case 'ogre-hearth':
          craftAt(0, 0, 1.1, () => hearth());
          stool(-34, 11, true);
          stool(34, 11, true);
          rimBowl(27, 6, 9, '#949d87', '#aa9d75');
          break;
        case 'orc-bivouac':
          craftAt(-9, 1, 0.85, () => tent());
          crateBody(27, 8, 0.65);
          craftAt(-25, -12, 0.6, () => flag(false));
          craftAt(29, -7, 0.45, () => ledgerDesk());
          break;
        case 'ash-roost':
          craftedDecoration('ashbeast-roost-scene');
          break;
        case 'crown-barracks':
          craftAt(0, 0, 0.9, () => craftedHouse('crown-ash-house'));
          craftAt(27, 6, 0.4, () => rack());
          break;
        default:
          return false;
      }
      return true;
    }

    function gate(family) {
      if (e.lockedOrchard) {
        blockwork(-37, -39, 74, 52, '#83786a', 8);
        recessedDoor(0, -33, 40, 43, false);
        mountedSconce(-29, -18);
        mountedSconce(29, -18);
        return;
      }
      if (e.passage) {
        blockwork(-37, -39, 74, 52, '#83786a', 8);
        recessedDoor(0, -33, 40, 43, true);
        for (let i = 0; i < 6; i++) {
          const w = 13 + i * 1.7, y = -12 + i * 5;
          softRect(-w, y, w * 2, 5, ['#413934','#594e43','#726453','#867664','#9b8972','#b19a7c'][i], 1);
          line([[-w, y], [w, y]], '#d0b992', 0.8);
        }
        mountedSconce(-29, -18);
        mountedSconce(29, -18);
        return;
      }
      if (carvedGateway(family)) return;
      if (e.kind === 'exit') {
        blockwork(-31, -32, 62, 47, '#8b9588', 8);
        recessedDoor(0, -27, 37, 42, true);
        poly(
          [
            [-35, -34],
            [0, -48],
            [35, -34],
          ],
          '#a0aa96',
        );
        return;
      }
      // Destination bodies share an anchor, not a facade. Exits retain a quiet generic doorway.
      const side = R.sideDungeons?.find((s) => s.id === family),
        theme = side?.theme;
      if (theme === 'cellar') {
        poly(
          [
            [-31, 13],
            [-27, -17],
            [-16, -30],
            [20, -30],
            [31, -15],
            [31, 13],
          ],
          '#858b76',
        );
        poly(
          [
            [-16, 13],
            [-16, -13],
            [-9, -22],
            [11, -22],
            [18, -13],
            [18, 13],
          ],
          '#233129',
        );
        for (const y of [-4, 3, 10])
          poly(
            [
              [-15, y],
              [17, y],
              [20, y + 4],
              [-18, y + 4],
            ],
            '#a29a7c',
          );
        poly(
          [
            [-31, -17],
            [-16, -30],
            [20, -30],
            [28, -20],
            [10, -23],
            [-17, -21],
          ],
          '#697c55',
        );
        for (const x of [-23, 24])
          line(
            [
              [x, -11],
              [x, 9],
            ],
            '#74604a',
            3,
          );
        line(
          [
            [-23, -13],
            [-16, -19],
          ],
          '#b39b70',
          2,
        );
        rect(22, -5, 8, 12, '#93724e');
        line(
          [
            [23, -2],
            [29, -2],
          ],
          '#c0a078',
          1.5,
        );
        return;
      }
      if (theme === 'flooded') {
        for (const x of [-26, -9, 10, 26])
          line(
            [
              [x, -3],
              [x, 16],
            ],
            '#736950',
            4,
          );
        rect(-29, -25, 58, 30, '#859282');
        poly(
          [
            [-34, -25],
            [-25, -45],
            [-3, -47],
            [13, -35],
            [29, -41],
            [34, -25],
          ],
          '#587b71',
        );
        for (const x of [-22, -12, 0, 13, 24])
          line(
            [
              [x, -22],
              [x, 3],
            ],
            '#697c6d',
            1.5,
          );
        rect(-9, -20, 18, 25, '#233d37');
        rect(14, -19, 9, 10, '#344b43');
        line(
          [
            [14, -15],
            [22, -15],
          ],
          '#a9b8a1',
          2,
        );
        line(
          [
            [-28, 7],
            [28, 7],
          ],
          '#a18b64',
          4,
        );
        line(
          [
            [-12, 11],
            [12, 11],
          ],
          '#a18b64',
          4,
        );
        line(
          [
            [-29, -28],
            [-18, -40],
          ],
          '#a8ad86',
          2,
        );
        for (const x of [-30, 29])
          line(
            [
              [x, 12],
              [x + 4, -3],
            ],
            '#7d946c',
            2,
          );
        return;
      }
      if (theme === 'keep') {
        rect(-26, -33, 52, 46, '#868b7e');
        for (const x of [-28, -14, 0, 14]) rect(x, -43, 11, 12, '#a1a394');
        rect(-9, -15, 18, 28, '#2e3831');
        rect(-16, -29, 5, 9, '#424c42');
        rect(10, -29, 5, 9, '#424c42');
        for (const y of [-23, -3, 9])
          line(
            [
              [-24, y],
              [24, y],
            ],
            '#626e64',
            1.5,
          );
        line(
          [
            [2, -42],
            [2, -59],
          ],
          '#9b815b',
          3,
        );
        poly(
          [
            [4, -58],
            [23, -54],
            [18, -44],
            [4, -47],
          ],
          '#b09a73',
        );
        poly(
          [
            [-29, 13],
            [-32, 1],
            [-23, -5],
            [-17, 13],
          ],
          '#737c70',
        );
        line(
          [
            [18, -37],
            [13, -22],
            [18, -14],
          ],
          '#586459',
          2,
        );
        return;
      }
      if (theme === 'shrine') {
        for (const x of [-27, 20]) {
          rect(x, -27, 8, 40, '#8c7e73');
          rect(x - 3, -30, 14, 5, '#b19b84');
        }
        poly(
          [
            [-33, -30],
            [-5, -52],
            [4, -45],
            [12, -48],
            [33, -30],
            [17, -30],
            [0, -42],
            [-18, -30],
          ],
          '#978571',
        );
        rect(-18, -20, 36, 33, '#66544d');
        rect(-10, -16, 20, 29, '#312a28');
        line(
          [
            [-8, -16],
            [8, 3],
          ],
          '#805c50',
          3,
        );
        line(
          [
            [25, -27],
            [25, -50],
          ],
          '#8e7054',
          3,
        );
        poly(
          [
            [27, -48],
            [39, -43],
            [27, -32],
          ],
          '#975f54',
        );
        line(
          [
            [-31, 12],
            [-19, 12],
          ],
          '#b3a08b',
          4,
        );
        poly(
          [
            [-30, -10],
            [-26, -19],
            [-23, -9],
          ],
          '#786a60',
        );
        return;
      }
      if (theme === 'foundry') {
        rect(-30, -23, 60, 36, '#666976');
        poly(
          [
            [-34, -24],
            [-23, -38],
            [25, -38],
            [34, -24],
          ],
          '#515c69',
        );
        rect(18, -56, 11, 33, '#666574');
        line(
          [
            [19, -49],
            [27, -49],
          ],
          '#a49aa6',
          2,
        );
        rect(-12, -19, 24, 32, '#272a31');
        for (const x of [-23, 23]) rect(x - 2, -20, 4, 33, '#9a8c7d');
        line(
          [
            [-24, -21],
            [24, -21],
          ],
          '#b0a080',
          3,
        );
        rect(-26, -15, 10, 12, '#393d45');
        line(
          [
            [-24, -11],
            [-17, -11],
          ],
          '#c08a64',
          2,
        );
        poly(
          [
            [-9, -32],
            [-1, -35],
            [8, -30],
            [1, -27],
          ],
          '#a8acb0',
        );
        line(
          [
            [-25, 6],
            [-17, 6],
          ],
          steel,
          3,
        );
        line(
          [
            [-21, 3],
            [-21, 12],
          ],
          '#8a735b',
          3,
        );
        return;
      }
      if (family === 'crypt') {
        rect(-28, -25, 56, 38, '#858b7d');
        poly(
          [
            [-31, -25],
            [-23, -41],
            [-10, -49],
            [10, -49],
            [23, -41],
            [31, -25],
          ],
          '#a1a591',
        );
        poly(
          [
            [-15, 13],
            [-15, -16],
            [-9, -29],
            [0, -34],
            [9, -29],
            [15, -16],
            [15, 13],
          ],
          '#202c27',
        );
        for (const x of [-25, 20]) {
          rect(x, -22, 5, 35, '#b2b29b');
          line(
            [
              [x, -13],
              [x + 5, -13],
            ],
            '#707a69',
            1.5,
          );
        }
        skull(0, -42, 5);
        for (const y of [7, 12])
          line(
            [
              [-19, y],
              [19, y],
            ],
            '#aaa68d',
            3,
          );
        for (const [x, y] of [
          [-22, -27],
          [23, -31],
          [-27, 8],
        ])
          oval(x, y, 4, 2, '#627c51');
        return;
      }
      if (family === 'archive') {
        rect(-31, -24, 62, 34, '#769591');
        for (const x of [-28, 20]) rect(x, -39, 8, 49, '#9db5a7');
        poly(
          [
            [-35, -39],
            [-14, -47],
            [15, -47],
            [35, -39],
            [30, -32],
            [-30, -32],
          ],
          '#638783',
        );
        rect(-14, -24, 28, 34, '#213a38');
        line(
          [
            [-12, -21],
            [12, -21],
          ],
          '#b8cfc0',
          2,
        );
        for (const x of [-23, 23]) {
          rect(x - 3, -25, 6, 18, '#4b7270');
          line(
            [
              [x - 3, -18],
              [x + 3, -18],
            ],
            '#a2b8a6',
            1.5,
          );
        }
        line(
          [
            [-29, 3],
            [29, 3],
          ],
          '#446b68',
          3,
        );
        for (const y of [8, 13])
          line(
            [
              [-23, y],
              [23, y],
            ],
            '#8fada0',
            4,
          );
        poly(
          [
            [-5, -36],
            [0, -41],
            [5, -36],
          ],
          '#c6d6b5',
        );
        return;
      }
      if (family === 'mine') {
        poly(
          [
            [-34, 13],
            [-32, -16],
            [-22, -34],
            [-3, -48],
            [19, -38],
            [33, -14],
            [34, 13],
          ],
          '#777d71',
        );
        poly(
          [
            [-19, 13],
            [-19, -13],
            [-11, -26],
            [11, -26],
            [20, -12],
            [20, 13],
          ],
          '#222c27',
        );
        for (const x of [-22, 22])
          line(
            [
              [x, 12],
              [x, -25],
            ],
            '#94744f',
            5,
          );
        line(
          [
            [-25, -26],
            [25, -26],
          ],
          '#b29665',
          6,
        );
        for (const x of [-14, 14])
          line(
            [
              [x, -23],
              [x + (x < 0 ? 7 : -7), -14],
            ],
            '#765c40',
            3,
          );
        for (const x of [-9, 9])
          line(
            [
              [x, -4],
              [x * 1.6, 14],
            ],
            steel,
            2,
          );
        for (const y of [1, 7, 13])
          line(
            [
              [-15, y],
              [15, y],
            ],
            '#977754',
            2,
          );
        poly(
          [
            [-29, -11],
            [-24, -17],
            [-19, -9],
          ],
          '#baaa84',
        );
        return;
      }
      if (family === 'abyss') {
        for (const side of [-1, 1]) {
          poly(
            [
              [side * 18, 13],
              [side * 22, -26],
              [side * 28, -51],
              [side * 36, -22],
              [side * 34, 13],
            ],
            '#65535c',
          );
          line(
            [
              [side * 27, -35],
              [side * 30, -9],
            ],
            '#ac7e6a',
            2,
          );
        }
        poly(
          [
            [-23, -24],
            [-13, -38],
            [0, -31],
            [13, -38],
            [23, -24],
            [18, -17],
            [-18, -17],
          ],
          '#886465',
        );
        poly(
          [
            [-17, 13],
            [-15, -14],
            [0, -25],
            [15, -14],
            [17, 13],
          ],
          '#241f27',
        );
        for (const x of [-10, 10])
          line(
            [
              [x, -16],
              [x, 8],
            ],
            '#8e8387',
            2,
          );
        line(
          [
            [-15, -4],
            [15, -4],
          ],
          '#8e8387',
          2,
        );
        oval(0, -32, 4, 5, '#cf956e');
        line(
          [
            [-28, 10],
            [28, 10],
          ],
          '#a47c65',
          3,
        );
        return;
      }
      if (family === 'citadel') {
        rect(-32, -29, 64, 42, '#666b7a');
        for (const x of [-34, 24]) {
          rect(x, -45, 10, 58, '#7d8290');
          poly(
            [
              [x - 2, -45],
              [x + 5, -59],
              [x + 12, -45],
            ],
            '#555c6b',
          );
        }
        poly(
          [
            [-25, -30],
            [0, -52],
            [25, -30],
          ],
          '#535c6c',
        );
        poly(
          [
            [-14, 13],
            [-14, -17],
            [0, -32],
            [14, -17],
            [14, 13],
          ],
          '#232530',
        );
        for (const x of [-9, 0, 9])
          line(
            [
              [x, -18],
              [x, 7],
            ],
            '#8b8d98',
            2,
          );
        line(
          [
            [-13, -12],
            [13, -12],
          ],
          '#b1a28a',
          2,
        );
        poly(
          [
            [-5, -40],
            [0, -48],
            [5, -40],
            [0, -34],
          ],
          '#b19ac0',
        );
        for (const y of [-23, -8, 7]) {
          line(
            [
              [-30, y],
              [-18, y],
            ],
            '#4b5262',
            1.5,
          );
          line(
            [
              [18, y],
              [30, y],
            ],
            '#4b5262',
            1.5,
          );
        }
        return;
      }
      rect(-30, -32, 60, 44, '#9b9988');
      rect(-17, -21, 34, 34, '#172727');
      poly(
        [
          [-34, -31],
          [0, -56],
          [34, -31],
        ],
        '#9b9988',
      );
      for (const x of [-27, 20]) {
        rect(x, -30, 7, 40, '#b1b1a0');
        line(
          [
            [x, -19],
            [x + 7, -19],
          ],
          ink,
          1,
        );
        line(
          [
            [x, -7],
            [x + 7, -7],
          ],
          ink,
          1,
        );
      }
      for (const side of [-1, 1])
        poly(
          [
            [side * 30, -33],
            [side * 33, -48],
            [side * 22, -34],
          ],
          gold,
        );
      oval(0, -40, 4, 6, '#e8b766');
    }
    function treasuryEntrance(boss) {
      if (craftedResidence(boss)) return;
      const wall = ['#baa888', '#aab1a1', '#a1aaa4', '#a18e7b', '#929ba5'][region],
        roof = ['#9b6350', '#618789', '#727a73', '#76585a', '#596478'][region],
        wood = ['#765b40', '#6c6652', '#69665d', '#5e4d46', '#51515e'][region],
        trim = ['#d8bd83', '#abd0c0', '#c8c4a3', '#c69a75', '#b6a5c2'][region];
      if (boss === 'thorn') {
        rect(-31, -22, 62, 37, wall);
        poly(
          [
            [-37, -22],
            [0, -51],
            [37, -22],
          ],
          roof,
        );
        rect(-15, -15, 30, 30, '#25362b');
        for (const x of [-25, 25])
          line(
            [
              [x, 9],
              [x, -30],
            ],
            wood,
            4,
          );
        for (const x of [-18, -7, 5, 16])
          poly(
            [
              [x, -29],
              [x + 4, -38],
              [x + 8, -29],
            ],
            '#61784f',
          );
        poly(
          [
            [-8, -34],
            [-4, -44],
            [0, -36],
            [5, -45],
            [9, -34],
          ],
          bone,
        );
        line(
          [
            [-28, 8],
            [28, 8],
          ],
          trim,
          2,
        );
      } else if (boss === 'mire') {
        for (const x of [-27, 27])
          line(
            [
              [x, 14],
              [x, -25],
            ],
            wood,
            5,
          );
        rect(-31, -19, 62, 31, wall);
        poly(
          [
            [-37, -18],
            [-26, -40],
            [27, -40],
            [37, -18],
          ],
          roof,
        );
        rect(-15, -12, 30, 24, '#29413c');
        for (const x of [-31, -20, -9, 3, 15, 27])
          line(
            [
              [x, -38],
              [x + 3, -49],
            ],
            '#7a8d67',
            2,
          );
        for (const x of [-11, 0, 11])
          poly(
            [
              [x, -23],
              [x + 4, -31],
              [x + 8, -23],
            ],
            '#6c7b59',
          );
        line(
          [
            [-28, 9],
            [28, 9],
          ],
          trim,
          2,
        );
      } else if (boss === 'ridge') {
        rect(-34, -25, 68, 40, wall);
        for (const x of [-32, 22]) rect(x, -31, 10, 46, '#7b7f76');
        poly(
          [
            [-38, -26],
            [0, -54],
            [38, -26],
          ],
          roof,
        );
        rect(-16, -15, 32, 30, '#262f2c');
        line(
          [
            [-28, -22],
            [28, -22],
          ],
          trim,
          3,
        );
        poly(
          [
            [-13, -35],
            [-19, -46],
            [-6, -40],
          ],
          bone,
        );
        poly(
          [
            [13, -35],
            [19, -46],
            [6, -40],
          ],
          bone,
        );
        for (const x of [-25, 25]) oval(x, 6, 5, 4, '#77796f');
      } else if (boss === 'cindermaw') {
        // Cindermaw uses the shared world-space shadow, not baked body shading.
        for (const [x, y, r, c] of [
          [-25, -5, 14, '#4a4652'],
          [-10, -20, 17, '#5a5160'],
          [9, -24, 18, '#514a59'],
          [27, -5, 14, '#45434d'],
        ])
          oval(x, y, r, r * 0.72, c);
        poly(
          [
            [-28, 11],
            [-23, -12],
            [-12, -31],
            [0, -39],
            [13, -31],
            [25, -12],
            [30, 11],
          ],
          '#4e4a54',
        );
        poly(
          [
            [-16, 10],
            [-12, -7],
            [0, -20],
            [13, -7],
            [17, 10],
          ],
          '#211f26',
        );
        for (const side of [-1, 1])
          poly(
            [
              [side * 19, -8],
              [side * 27, -24],
              [side * 31, -7],
            ],
            '#77615b',
          );
        for (const x of [-16, 0, 16]) glint(x, 5, '#d78357', 1.8);
        line(
          [
            [-27, 10],
            [27, 10],
          ],
          trim,
          2,
        );
      } else {
        rect(-35, -27, 70, 42, wall);
        for (const x of [-33, 24]) rect(x, -38, 9, 53, '#686875');
        poly(
          [
            [-40, -28],
            [0, -58],
            [40, -28],
          ],
          roof,
        );
        rect(-16, -17, 32, 32, '#21232c');
        poly(
          [
            [0, -48],
            [7, -37],
            [0, -26],
            [-7, -37],
          ],
          '#a18caf',
        );
        for (const x of [-24, 24])
          poly(
            [
              [x - 5, -28],
              [x, -43],
              [x + 5, -28],
            ],
            '#72637f',
          );
        line(
          [
            [-30, 8],
            [30, 8],
          ],
          trim,
          2,
        );
        glint(0, -39, '#dfc6e8', 2);
      }
    }
    function building(kind) {
      if (!craftedService(kind)) craftedHouse(kind);
    }

    function settlementBuilding(kind) {
      craftedSettlement(kind);
    }

    function ambientAt(x, y, scale, index, paint) {
      ambientLayer?.onPart?.({ index, x, y });
      if (
        ambientLayer?.mode === 'static' ||
        (ambientLayer?.mode === 'part' && ambientLayer.index !== index)
      )
        return;
      const motion = ambientLayer
        ? { x: 0, y: 0, facing: 1 }
        : ambientAnimalPose(e, index, e.ambientTime || 0);
      ctx.save();
      ctx.translate(x + motion.x, y + motion.y);
      ctx.scale(scale * motion.facing, scale);
      paintingAmbient = true;
      try {
        paint();
      } finally {
        paintingAmbient = false;
        ctx.restore();
      }
    }
    function craftAt(x, y, scale, paint) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      paint();
      ctx.restore();
    }
    function timber(a, b, width = 5, color = '#816247') {
      line([a, b], '#403d32', width + 1.3);
      line([a, b], color, width);
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy) || 1,
        nx = -dy / len,
        ny = dx / len;
      line(
        [
          [a[0] + nx, a[1] + ny],
          [b[0] + nx, b[1] + ny],
        ],
        '#bb9c70',
        0.7,
      );
      for (const t of [0.12, 0.88]) fillOval(a[0] + dx * t, a[1] + dy * t, 1, 1, '#3d4036');
    }
    function boards(x, y, w, h, color = '#8b6b49', horizontal = false) {
      poly(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        color,
      );
      const span = horizontal ? h : w;
      for (let q = 6, i = 0; q < span; q += i++ % 2 ? 8 : 7) {
        const a = horizontal ? [x, y + q] : [x + q, y],
          b = horizontal ? [x + w, y + q + 0.5] : [x + q + 0.7, y + h];
        line([a, b], '#584934', 0.8);
        if (i % 2 === 0)
          line(
            horizontal
              ? [
                  [x + 4, y + q - 2],
                  [x + w - 5, y + q - 1],
                ]
              : [
                  [x + q - 2, y + 3],
                  [x + q - 1, y + h - 4],
                ],
            '#b99c70',
            0.6,
          );
      }
    }
    function blockwork(x, y, w, h, color = '#85877b', course = 7, frontOnly = false) {
      rect(x, y, w, h, color);
      for (let q = course, i = 0; q < h; q += course, i++) {
        line(
          [
            [x, y + q],
            [x + w, y + q],
          ],
          '#505b54',
          0.75,
        );
        for (let z = i % 2 ? 7 : 14; z < w; z += 15)
          line(
            [
              [x + z, y + q - course + 1],
              [x + z, y + q - 0.5],
            ],
            '#59645a',
            0.7,
          );
      }
      line(
        [
          [x + 1, y + 1],
          [x + w - 1, y + 1],
        ],
        '#b5b6a0',
        1.2,
      );
      if (frontOnly) return;
      poly(
        [
          [x + w, y],
          [x + w + 4, y - 2],
          [x + w + 4, y + h - 3],
          [x + w, y + h],
        ],
        '#5a655d',
      );
    }
    function rockPiece(x, y, w = 20, h = 15, dark = false) {
      const base = dark ? '#55515f' : '#858b7d',
        light = dark ? '#82788d' : '#a9ad98';
      poly(
        [
          [x - w, y + 4],
          [x - w * 0.75, y - h * 0.55],
          [x - w * 0.15, y - h],
          [x + w * 0.65, y - h * 0.7],
          [x + w, y + 1],
          [x + w * 0.55, y + 7],
          [x - w * 0.6, y + 8],
        ],
        base,
      );
      poly(
        [
          [x - w * 0.75, y - h * 0.55],
          [x - w * 0.15, y - h],
          [x + w * 0.65, y - h * 0.7],
          [x + w * 0.1, y - 1],
          [x - w * 0.6, y + 2],
        ],
        light,
      );
      line(
        [
          [x - w * 0.15, y - h + 2],
          [x + w * 0.1, y - 1],
          [x + w * 0.55, y + 5],
        ],
        dark ? '#3d3d48' : '#59675f',
        0.9,
      );
    }
    function flame(x = 0, y = 0, size = 1, violet = false) {
      craftAt(x, y, size, () => {
        shaped(
          violet ? '#b47cba' : '#d98948',
          () => {
            ctx.moveTo(-8, 0);
            ctx.bezierCurveTo(-14, -8, -3, -15, -7, -23);
            ctx.quadraticCurveTo(0, -18, 1, -12);
            ctx.quadraticCurveTo(10, -22, 6, -29);
            ctx.bezierCurveTo(18, -14, 14, -2, 7, 1);
            ctx.quadraticCurveTo(0, 4, -8, 0);
          },
          0.7,
        );
        shaped(
          violet ? '#ead2d1' : '#f6cd7c',
          () => {
            ctx.moveTo(-4, 0);
            ctx.quadraticCurveTo(-5, -8, 1, -14);
            ctx.quadraticCurveTo(0, -7, 5, -5);
            ctx.quadraticCurveTo(10, 2, -4, 0);
          },
          0.4,
        );
      });
    }
    function coals(x = 0, y = 4, size = 1) {
      craftAt(x, y, size, () => {
        oval(0, 0, 20, 6, '#4c4540');
        for (const [a, b, r] of [
          [-13, 0, 4],
          [-5, 2, 5],
          [3, -1, 4],
          [12, 1, 5],
        ]) {
          softRect(a - r, b - 2, r * 1.8, 4, '#795244', 1);
          line(
            [
              [a - r + 1, b],
              [a + r - 1, b],
            ],
            '#db8e55',
            0.8,
          );
        }
      });
    }
    function hearth(industrial = false, dark = false) {
      if (industrial) blockwork(20, -50, 10, 27, dark ? '#6b6d76' : '#828778', 7);

      blockwork(-27, -31, 54, 42, dark ? '#64606b' : '#8d8877', 8);
      shaped('#332e2d', () => {
        ctx.moveTo(-18, 9);
        ctx.lineTo(-18, -13);
        ctx.quadraticCurveTo(0, -33, 18, -13);
        ctx.lineTo(18, 9);
      });
      for (const side of [-1, 1])
        poly(
          [
            [side * 18, -11],
            [side * 22, -14],
            [side * 16, -25],
            [side * 11, -21],
          ],
          dark ? '#89808e' : '#b3a58a',
        );
      fillOval(0, -24, 13, 5, '#252729', 0.25);
      coals(0, 6, 0.8);
      flame(0, 5, 0.72, dark);
      poly(
        [
          [-30, 10],
          [26, 10],
          [32, 16],
          [-33, 16],
        ],
        '#777368',
      );
      if (industrial) {
        softRect(-17, -5, 34, 5, '#645f57', 1);
        oval(0, -5, 10, 4, '#443f3c');
        oval(0, -6, 7, 2, '#e4bb87');
      }
    }
    function stool(x, y, stone = false) {
      craftAt(x, y, 1, () => {
        for (const side of [-1, 1])
          timber([side * 6, -1], [side * 8, 12], 4, stone ? '#7e8276' : '#765a41');
        oval(0, -2, 12, 5, stone ? '#a4a797' : '#a8895e');
        line(
          [
            [-8, -3],
            [7, -4],
          ],
          stone ? '#c4c4ad' : '#d2b27e',
          0.8,
        );
      });
    }
    function table(w = 44) {
      for (const side of [-1, 1]) timber([side * (w / 2 - 6), -4], [side * (w / 2 - 5), 15], 4);
      timber([-w / 2 + 5, 8], [w / 2 - 5, 8], 3);
      poly(
        [
          [-w / 2, -16],
          [w / 2, -16],
          [w / 2 + 5, -4],
          [-w / 2 - 4, -4],
        ],
        '#aa885c',
      );
      boards(-w / 2 - 3, -4, w + 7, 5, '#73553c', true);
      line(
        [
          [-w / 2 + 3, -10],
          [w / 2 - 2, -10],
        ],
        '#d4b57d',
        0.8,
      );
    }
    function paper(x = -12, y = -13, w = 22) {
      shaped(
        '#e0d5b2',
        () => {
          ctx.moveTo(x, y);
          ctx.lineTo(x + w, y - 1);
          ctx.quadraticCurveTo(x + w - 3, y + 5, x + w + 2, y + 8);
          ctx.lineTo(x - 2, y + 9);
          ctx.quadraticCurveTo(x + 2, y + 4, x, y);
        },
        0.7,
      );
      for (let z = 3; z < 7; z += 2)
        line(
          [
            [x + 4, y + z],
            [x + w - 4, y + z],
          ],
          '#989b83',
          0.6,
        );
    }
    function bottle(x, y, c = '#89a6a2', scale = 1) {
      craftAt(x, y, scale, () => {
        shaped(c, () => {
          ctx.moveTo(-3, -12);
          ctx.lineTo(3, -12);
          ctx.lineTo(3, -7);
          ctx.quadraticCurveTo(8, -4, 6, 4);
          ctx.quadraticCurveTo(0, 8, -6, 4);
          ctx.quadraticCurveTo(-8, -4, -3, -7);
        });
        line(
          [
            [-3, -13],
            [3, -13],
          ],
          '#a78e61',
          2,
        );
        line(
          [
            [-3, -3],
            [-4, 2],
          ],
          '#e3edcd',
          1,
        );
        line(
          [
            [-4, 1],
            [4, 1],
          ],
          '#596f6b',
          0.7,
        );
      });
    }
    function sack(x, y, size = 1, c = '#b3a078') {
      craftAt(x, y, size, () => {
        shaped(c, () => {
          ctx.moveTo(-4, -15);
          ctx.quadraticCurveTo(-2, -9, -9, -4);
          ctx.bezierCurveTo(-17, 10, 17, 13, 10, -3);
          ctx.quadraticCurveTo(3, -9, 5, -15);
          ctx.quadraticCurveTo(0, -11, -4, -15);
        });
        line(
          [
            [-5, -10],
            [5, -10],
          ],
          '#6e654b',
          2,
        );
        line(
          [
            [-6, -2],
            [-8, 4],
          ],
          '#d6c19a',
          1,
        );
      });
    }
    function chest(sealed = false, size = 1) {
      craftAt(0, 0, size, () => {
        boards(-22, -10, 44, 24, '#8b6744');
        poly(
          [
            [22, -10],
            [28, -15],
            [28, 9],
            [22, 14],
          ],
          '#604c36',
        );
        shaped('#a48154', () => {
          ctx.moveTo(-22, -10);
          ctx.quadraticCurveTo(-23, -27, 0, -28);
          ctx.quadraticCurveTo(23, -27, 22, -10);
          ctx.quadraticCurveTo(0, -7, -22, -10);
        });
        for (const x of [-13, 12]) {
          line(
            [
              [x, -24],
              [x, -11],
              [x, 13],
            ],
            '#5b625c',
            4,
          );
          line(
            [
              [x - 1, -23],
              [x - 1, 11],
            ],
            '#b4b69a',
            0.7,
          );
          for (const y of [-19, -7, 9]) oval(x, y, 1, 1, '#d0c0a0');
        }
        softRect(-4, -7, 8, 10, '#c3a166', 1);
        oval(0, -3, 1.2, 1.5, '#3e4539');
        line(
          [
            [0, -2],
            [0, 1],
          ],
          '#3e4539',
          1,
        );
        for (const x of [-18, 17]) softRect(x - 2, 12, 5, 4, '#594b39', 1);
        if (sealed) {
          line(
            [
              [-19, -17],
              [20, 8],
            ],
            '#cdbb8e',
            1.5,
          );
          oval(8, 0, 4, 3.7, '#9f5351');
          paper(13, -6, 8);
        }
      });
    }
    function crateBody(x = 0, y = 0, size = 1) {
      craftAt(x, y, size, () => {
        boards(-20, -17, 40, 30);
        poly(
          [
            [20, -17],
            [26, -22],
            [26, 7],
            [20, 13],
          ],
          '#65523c',
        );
        poly(
          [
            [-20, -17],
            [-14, -22],
            [26, -22],
            [20, -17],
          ],
          '#bd9b6a',
        );
        for (const a of [-15, 15]) timber([a, -17], [a, 12], 3, '#b39a6d');
        timber([-17, 9], [17, -14], 3, '#aa8d60');
        for (const a of [-15, 15]) for (const b of [-13, 9]) oval(a, b, 1, 1, '#443e32');
      });
    }
    function rimBowl(x, y, w = 15, c = '#7b8176', contents = '#9aa493') {
      oval(x, y + 4, w, 6, c);
      oval(x, y, w, 5, c);
      oval(x, y - 1, w - 3, 3, contents);
      line(
        [
          [x - w + 3, y + 2],
          [x + w - 4, y + 3],
        ],
        '#bcc0a4',
        0.8,
      );
    }
    function nest(x = 0, y = 4, size = 1, wet = false) {
      craftAt(x, y, size, () => {
        oval(0, 0, 25, 9, wet ? '#726d50' : '#8b7852');
        oval(0, -1, 18, 5, wet ? '#535c43' : '#635e44');
        for (let i = 0; i < 12; i++) {
          const a = i * 0.58;
          line(
            [
              [Math.cos(a) * 19, Math.sin(a) * 5],
              [Math.cos(a + 0.6) * 24, Math.sin(a + 0.6) * 8],
            ],
            i % 2 ? '#b9a371' : '#7b8860',
            1.3,
          );
        }
        for (const x of [-15, -5, 7])
          line(
            [
              [x, 0],
              [x + 7, 2],
            ],
            '#c3b18a',
            0.8,
          );
      });
    }
    function flag(crown = region === 4, x = -17, y = 14) {
      timber([x, y], [x, y - 60], 3, '#7e674a');
      shaped(
        crown ? '#62506f' : ['#8b7454', '#6e9588', '#7f8b7d', '#947863', '#62506f'][region],
        () => {
          ctx.moveTo(x + 1, y - 58);
          ctx.bezierCurveTo(x + 15, y - 64, x + 20, y - 52, x + 33, y - 56);
          ctx.lineTo(x + 31, y - 30);
          ctx.bezierCurveTo(x + 17, y - 26, x + 14, y - 39, x + 1, y - 33);
        },
      );
      line(
        [
          [x + 4, y - 55],
          [x + 4, y - 36],
        ],
        '#c4ad7d',
        1.1,
      );
      line(
        [
          [x + 1, y - 53],
          [x - 2, y - 53],
        ],
        '#c6b790',
        1.6,
      );
      if (crown) craftAt(x + 18, y - 43, 1.05, () => drawDarkLordProfile(ctx, true));
      else
        line(
          [
            [x + 17, y - 50],
            [x + 17, y - 39],
          ],
          '#d0b47b',
          1.8,
        );
    }
    function wheel(x, y, r = 11, broken = false) {
      oval(x + 2, y, r, r, '#534b3c');
      oval(x, y, r, r, '#7b6548');
      oval(x, y, r - 2, r - 2, '#453f35');
      for (let i = 0; i < 8; i++) {
        if (broken && i === 3) continue;
        const a = (i * Math.PI) / 4;
        line(
          [
            [x, y],
            [x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)],
          ],
          '#b09668',
          1.8,
        );
      }
      oval(x, y, 3, 3, '#b6a477');
      oval(x, y, 1, 1, '#4e4f42');
    }
    function cartBody(loaded = false, broken = false) {
      timber([-27, 3], [25, 3], 5, '#55564a');
      wheel(-20, 12, 10, broken);
      wheel(22, 12, 10);
      boards(-30, -14, 58, 22, '#947149', true);
      poly(
        [
          [-30, -14],
          [-22, -20],
          [33, -20],
          [28, -14],
        ],
        '#ba9767',
      );
      timber([-31, -14], [28, -14], 3);
      timber([27, -8], [47, 2], 4);
      if (loaded) {
        restingObject(-12, -14, 9, () => crateBody(0, -7.15, 0.55));
        restingObject(16, -14, 7, () => sack(0, -6, 0.8));
        line(
          [
            [-28, -13],
            [21, -27],
            [29, -11],
          ],
          '#d1bb88',
          1.8,
        );
      }
      if (broken) {
        timber([-4, 7], [10, 19], 3);
        timber([-28, -7], [-3, 14], 3);
      }
    }
    function bed(royal = false) {
      for (const x of [-25, 25]) timber([x, -15], [x, 15], 4);
      boards(-26, 4, 52, 6, '#796044', true);
      softRect(-23, -13, 46, 18, royal ? '#706178' : '#6f8581', 5);
      softRect(-21, -12, 14, 12, '#d2c3a1', 4);
      shaped(royal ? '#88718b' : '#839995', () => {
        ctx.moveTo(-4, -12);
        ctx.lineTo(21, -12);
        ctx.quadraticCurveTo(27, -4, 24, 10);
        ctx.lineTo(15, 8);
        ctx.lineTo(13, 3);
        ctx.lineTo(-6, 3);
      });
      line(
        [
          [0, -10],
          [0, 1],
          [16, 4],
          [18, 8],
        ],
        '#c6c8ad',
        1,
      );
      oval(-17, -7, 4, 2, '#b3ad94');
      oval(30, 13, 5, 3, '#5c4a37');
      oval(38, 12, 5, 3, '#5c4a37');
    }
    function tent(crown = false, lean = false) {
      const c = crown ? '#786675' : ['#aa9871', '#7d9d8b', '#8a948a', '#a68c6b', '#786675'][region];
      timber([-24, 10], [-12, -32], 3);
      timber([25, 10], [5, -32], 3);
      shaped(c, () => {
        ctx.moveTo(-35, 11);
        ctx.quadraticCurveTo(-25, -12, -13, -36);
        ctx.quadraticCurveTo(-4, -39, 6, -34);
        ctx.quadraticCurveTo(21, -12, 35, 10);
        ctx.quadraticCurveTo(15, 15, 0, 9);
        ctx.quadraticCurveTo(-18, 13, -35, 11);
      });
      shaped('#474d3d', () => {
        ctx.moveTo(-10, 9);
        ctx.quadraticCurveTo(-7, -8, -3, -27);
        ctx.quadraticCurveTo(3, -9, 14, 10);
      });
      line(
        [
          [-29, 8],
          [-13, -34],
          [6, -33],
          [29, 8],
        ],
        '#d2c09b',
        1.2,
      );
      line(
        [
          [-30, 3],
          [-43, 15],
        ],
        '#baa780',
        1.2,
      );
      line(
        [
          [30, 3],
          [43, 15],
        ],
        '#baa780',
        1.2,
      );
      if (lean) craftAt(2, 6, 0.45, () => bed());
      else {
        line(
          [
            [4, -28],
            [17, 7],
          ],
          '#6b6650',
          2,
        );
        line(
          [
            [-10, -27],
            [-19, 5],
          ],
          '#d3c2a0',
          3,
        );
      }
    }
    function ledgerDesk(map = false, game = false) {
      table(48);
      if (map) {
        paper(-18, -14, 32);
        line(
          [
            [-13, -9],
            [-2, -12],
            [10, -7],
          ],
          '#8b7255',
          1,
        );
        for (const x of [-8, 7]) {
          line(
            [
              [x, -9],
              [x, -18],
            ],
            '#554f44',
            1,
          );
          softPoly(
            [
              [x, -18],
              [x + 5, -16],
              [x, -14],
            ],
            '#866a77',
            0.4,
          );
        }
      } else if (game) {
        poly(
          [
            [-16, -14],
            [12, -14],
            [17, -7],
            [-20, -7],
          ],
          '#d0bf94',
        );
        for (const x of [-10, -2, 6])
          for (const y of [-12, -9]) softRect(x, y, 3, 2, (x + y) % 3 ? '#695847' : '#bcaa7c', 0.3);
        oval(-5, -13, 2, 2, '#484b43');
        oval(9, -10, 2, 2, '#976e56');
      } else {
        softRect(-15, -15, 25, 8, '#61524d', 1);
        paper(-12, -17, 20);
        oval(17, -11, 3, 2.5, '#454c45');
        line(
          [
            [17, -12],
            [22, -23],
          ],
          '#d6caa8',
          1.3,
        );
      }
    }
    function rack(tools = false, farm = false) {
      for (const x of [-23, 23]) timber([x, 14], [x, -35], 5);
      timber([-25, -27], [25, -27], 5);
      timber([-24, 4], [24, 4], 3);
      for (const x of [-14, 0, 14]) {
        timber([x, 8], [x, -26], 2.7, '#ad895a');
        oval(x, -24, 1, 1, '#d7c49a');
        if (tools) {
          if (x === -14) softRect(x - 6, -33, 12, 7, '#89958f', 1.5);
          else if (x === 0)
            shaped('#8b9a93', () => {
              ctx.moveTo(-5, -28);
              ctx.lineTo(5, -28);
              ctx.lineTo(6, -19);
              ctx.quadraticCurveTo(0, -14, -6, -19);
            });
          else
            for (const dx of [-4, 0, 4])
              line(
                [
                  [x + dx, -34],
                  [x + dx, -25],
                  [x, -22],
                ],
                '#99a399',
                1.5,
              );
        } else if (x === -14) {
          line(
            [
              [x, 10],
              [x, -38],
            ],
            '#aa895b',
            2.8,
          );
          poly(
            [
              [x, -44],
              [x + 4, -35],
              [x, -32],
              [x - 4, -35],
            ],
            steel,
          );
        } else if (x === 14) {
          line(
            [
              [x, 10],
              [x, -29],
            ],
            '#aa895b',
            3,
          );
          softPoly(
            [
              [x - 2, -34],
              [x + 10, -34],
              [x + 11, -23],
              [x - 2, -25],
            ],
            steel,
            1,
          );
        } else {
          sword(x, -7);
        }
      }
    }
    function chainLinks(x = -16, y = 7, count = 6) {
      for (let i = 0; i < count; i++) {
        oval(x + i * 6, y + (i % 2), i % 2 ? 2 : 4, i % 2 ? 4 : 2, '#737e78');
        if (i % 2 === 0) oval(x + i * 6, y, 2, 1, '#d1d0b6');
      }
    }
    function lantern(x = 0, y = -20) {
      timber([x, y + 33], [x, y + 2], 3);
      // Recessed, tapered glass with a visible metal cage; daytime glass is
      // unlit, while nighttime flame is painted inside this exact silhouette.
      poly(
        [
          [x - 7, y - 5],
          [x + 7, y - 5],
          [x + 6, y + 11],
          [x - 6, y + 11],
        ],
        '#4b574e',
      );
      poly(
        [
          [x - 4, y - 2],
          [x + 4, y - 2],
          [x + 3.5, y + 9],
          [x - 3.5, y + 9],
        ],
        '#86785c',
      );
      line(
        [
          [x, y - 2],
          [x, y + 9],
        ],
        '#515749',
        1,
      );
      line(
        [
          [x - 6, y + 11],
          [x + 6, y + 11],
        ],
        '#62685b',
        2,
      );
      poly(
        [
          [x - 9, y - 5],
          [x, y - 11],
          [x + 9, y - 5],
        ],
        '#7e8375',
      );
      line(
        [
          [x - 3, y - 11],
          [x - 3, y - 16],
          [x + 4, y - 16],
        ],
        '#666d61',
        1.8,
      );
      line(
        [
          [x - 2.2, y - 1],
          [x - 1.2, y + 4],
        ],
        '#b0a084',
        0.6,
      );
    }
    // Original roadside identity: the same tall weathered post and hooked
    // cage, with readable panes/rim instead of the pasted rectangular flare.
    function roadsideLamp() {
      timber([0, 15], [0, -42], 4, '#75664e');
      line(
        [
          [-1.4, -6],
          [-1.4, -36],
        ],
        '#a69370',
        0.85,
      );
      line(
        [
          [1.8, -15],
          [1.8, 3],
        ],
        '#4b5144',
        0.65,
      );
      for (const yy of [3, -14, -28]) oval(0.6, yy, 0.85, 1.2, '#4c4c3c');
      line(
        [
          [0, -45],
          [0, -58],
          [4.5, -62],
          [9, -62],
        ],
        '#525a51',
        2.4,
      );
      line(
        [
          [1, -45],
          [1, -56],
          [5, -60],
        ],
        '#ad9877',
        0.65,
      );
      oval(9, -61, 1.5, 1.6, '#676f60');
      // Slightly tapered ironwork; glass sits behind a metal crossbar.
      softPoly(
        [
          [-8, -48],
          [8, -48],
          [7.2, -33],
          [-7.2, -33],
        ],
        '#3e4a43',
        1,
      );
      softPoly(
        [
          [-5.8, -46.4],
          [5.8, -46.4],
          [5.2, -34.8],
          [-5.2, -34.8],
        ],
        '#8b8169',
        0.7,
      );
      line(
        [
          [-4.7, -45],
          [-4.7, -36],
        ],
        '#b2a387',
        0.85,
      );
      line(
        [
          [0, -47],
          [0, -34],
        ],
        '#4b5249',
        1.2,
      );
      line(
        [
          [4.5, -45],
          [4.5, -36],
        ],
        '#54594b',
        0.6,
      );
      softPoly(
        [
          [-9.5, -49],
          [0, -55],
          [9.5, -49],
          [8.8, -46.7],
          [-8.8, -46.7],
        ],
        '#606b5e',
        1.2,
      );
      line(
        [
          [-8.4, -49.3],
          [0, -53.8],
          [8.4, -49.3],
        ],
        '#b6ae90',
        1,
      );
      softPoly(
        [
          [-8.2, -34.1],
          [8.2, -34.1],
          [6.2, -31.8],
          [-6.2, -31.8],
        ],
        '#4a544c',
        0.9,
      );
      line(
        [
          [-7.4, -34.8],
          [7.4, -34.8],
        ],
        '#998f70',
        1,
      );
    }
    function pool(wet = true) {
      shaped(wet ? '#6c8378' : '#85765a', () => {
        ctx.moveTo(-34, 4);
        ctx.bezierCurveTo(-38, -5, -17, -9, -7, -7);
        ctx.bezierCurveTo(4, -14, 36, -6, 34, 3);
        ctx.quadraticCurveTo(23, 14, 7, 10);
        ctx.quadraticCurveTo(-16, 15, -34, 4);
      });
      fillOval(0, 1, 26, 6, wet ? '#7eaaa0' : '#9c8d70', 0.6);
      for (const [x, y] of [
        [-12, 0],
        [8, 4],
        [18, -2],
      ])
        line(
          [
            [x - 5, y],
            [x + 2, y - 1],
            [x + 7, y],
          ],
          wet ? '#bfd2b8' : '#b3a287',
          0.8,
        );
    }
    function foliage(x, y, w = 15, h = 12, c = '#648251') {
      shaped(c, () => {
        ctx.moveTo(x - w, y + 2);
        ctx.bezierCurveTo(
          x - w - 3,
          y - h * 0.3,
          x - w * 0.5,
          y - h * 0.5,
          x - w * 0.7,
          y - h * 0.8,
        );
        ctx.quadraticCurveTo(x - w * 0.2, y - h * 1.3, x + 1, y - h);
        ctx.quadraticCurveTo(x + w * 0.6, y - h * 1.2, x + w * 0.5, y - h * 0.5);
        ctx.quadraticCurveTo(x + w * 1.3, y - h * 0.4, x + w, y + 2);
        ctx.quadraticCurveTo(x, y + h * 0.4, x - w, y + 2);
      });
      line(
        [
          [x - w * 0.5, y - 3],
          [x - 2, y - h * 0.45],
          [x + w * 0.4, y - h * 0.3],
        ],
        '#93aa6e',
        0.8,
      );
    }
    function grassTuft(x = 0, y = 6, wet = false, seed = false) {
      for (const [dx, h] of [
        [-12, 16],
        [-5, 24],
        [2, 19],
        [9, 27],
        [15, 15],
      ]) {
        ctx.strokeStyle = wet ? '#719877' : '#82965e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + dx * 0.4, y);
        ctx.quadraticCurveTo(x + dx, y - h * 0.8, x + dx + (dx < 0 ? -4 : 3), y - h);
        ctx.stroke();
        if (seed) oval(x + dx + 3, y - h, 1.5, 3, '#b7ac7b');
      }
    }
    // Growing wood has tapered grain and forks, never the rivets of built timber.
    function grownStem(a, b, width = 4, color = '#806747') {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len,
        ny = dx / len;
      shaped(
        color,
        () => {
          ctx.moveTo(a[0] + (nx * width) / 2, a[1] + (ny * width) / 2);
          ctx.quadraticCurveTo(
            a[0] + dx * 0.55 + nx * width * 0.55,
            a[1] + dy * 0.55 + ny * width * 0.55,
            b[0],
            b[1],
          );
          ctx.quadraticCurveTo(
            a[0] + dx * 0.55 - nx * width * 0.2,
            a[1] + dy * 0.55 - ny * width * 0.2,
            a[0] - (nx * width) / 2,
            a[1] - (ny * width) / 2,
          );
        },
        0.6,
      );
      line(
        [
          [a[0], a[1]],
          [a[0] + dx * 0.55, a[1] + dy * 0.55],
          [b[0], b[1]],
        ],
        '#a18b62',
        0.55,
      );
    }
    function naturalTrunk(dead = false, birch = false) {
      const bark = birch ? '#c7c7ab' : dead ? '#736149' : '#7a6044';
      // One continuous silhouette joins both forks to the trunk, with flared roots.
      shaped(bark, () => {
        ctx.moveTo(-9, 14);
        ctx.quadraticCurveTo(-3, 6, -4, -9);
        ctx.quadraticCurveTo(-13, -18, -19, -28);
        ctx.lineTo(-21, -37);
        ctx.lineTo(-18, -34);
        ctx.lineTo(-17, -38);
        ctx.quadraticCurveTo(-16, -27, -12, -23);
        ctx.quadraticCurveTo(-6, -18, -3, -15);
        ctx.lineTo(-3, -31);
        ctx.lineTo(-5, -43);
        ctx.lineTo(-2, -41);
        ctx.lineTo(0, -46);
        ctx.lineTo(2, -41);
        ctx.lineTo(3, -25);
        ctx.quadraticCurveTo(9, -29, 14, -34);
        ctx.lineTo(24, -37);
        ctx.lineTo(22, -34);
        ctx.lineTo(26, -34);
        ctx.quadraticCurveTo(15, -31, 11, -25);
        ctx.quadraticCurveTo(5, -19, 4, -12);
        ctx.quadraticCurveTo(4, 5, 10, 14);
        ctx.lineTo(3, 11);
        ctx.lineTo(0, 15);
        ctx.lineTo(-3, 12);
      });
      line(
        [
          [-2, 10],
          [-1, -9],
          [-2, -25],
          [-2, -36],
        ],
        birch ? '#8d907e' : '#4f4b36',
        0.9,
      );
      line(
        [
          [-13, -27],
          [-9, -22],
          [-3, -17],
          [-1, -10],
        ],
        '#a9956c',
        0.8,
      );
      line(
        [
          [2, -15],
          [7, -24],
          [16, -32],
        ],
        birch ? '#a7ad94' : '#b0986a',
        0.75,
      );
      if (dead) {
        shaped(
          '#a18a65',
          () => {
            ctx.moveTo(-3, 2);
            ctx.lineTo(-2, -11);
            ctx.lineTo(1, -16);
            ctx.lineTo(0, -2);
            ctx.lineTo(2, 5);
          },
          0.4,
        );
        for (const [x, y] of [
          [-18, -35],
          [0, -43],
          [23, -35],
        ])
          line(
            [
              [x - 1, y + 2],
              [x, y],
              [x + 1, y + 2],
            ],
            '#c2aa7a',
            0.7,
          );
        line(
          [
            [-5, 12],
            [-3, 3],
            [-4, -3],
          ],
          '#353e34',
          1.3,
        );
      }
    }
    function naturalLog(
      x = 0,
      y = 5,
      length = 54,
      width = 11,
      burnt = false,
      drift = false,
      fork = true,
    ) {
      craftAt(x, y, 1, () => {
        const lo = -length / 2,
          hi = length / 2,
          r = width / 2;
        const bark = drift ? '#aca083' : burnt ? '#514a40' : '#786044';
        shaped(bark, () => {
          ctx.moveTo(lo + 2, r);
          ctx.lineTo(lo - 2, r * 0.25);
          ctx.lineTo(lo + 1, -r * 0.35);
          ctx.lineTo(lo, -r);
          ctx.quadraticCurveTo(-14, -r - 2, -8, -r * 0.8);
          if (fork) {
            ctx.quadraticCurveTo(-11, -12, -13, -16);
            ctx.lineTo(-10, -14);
            ctx.lineTo(-10, -18);
            ctx.quadraticCurveTo(-7, -13, -4, -r);
          }
          ctx.quadraticCurveTo(10, -r - 1, hi, -r * 0.8);
          ctx.lineTo(hi + 1, r * 0.8);
          ctx.quadraticCurveTo(7, r + 2, lo + 2, r);
        });
        if (drift) {
          line(
            [
              [lo + 1, 0],
              [-15, -2],
              [-3, 0],
              [12, -2],
              [hi, -3],
            ],
            '#d5c7a7',
            1.1,
          );
          for (const dy of [-2, 2])
            line(
              [
                [hi - 9, dy],
                [hi - 2, dy - 1],
                [hi + 2, dy - 2],
              ],
              '#796f58',
              0.8,
            );
        } else {
          // Solid irregular cut end: a pale heartwood face, not a dark pipe opening.
          shaped(
            burnt ? '#8e7858' : '#c5a26c',
            () => {
              ctx.moveTo(hi - 1, -r * 0.85);
              ctx.quadraticCurveTo(hi + 5, -r, hi + 4, 1);
              ctx.quadraticCurveTo(hi + 4, r + 2, hi - 1, r * 0.8);
              ctx.quadraticCurveTo(hi - 4, 0, hi - 1, -r * 0.85);
            },
            0.8,
          );
          ctx.strokeStyle = burnt ? '#5f533c' : '#9d7f50';
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(hi, -r * 0.5);
          ctx.bezierCurveTo(hi + 3, -r * 0.5, hi + 3, r * 0.6, hi, r * 0.45);
          ctx.stroke();
          line(
            [
              [hi + 1, r * 0.1],
              [hi + 3, r * 0.7],
            ],
            '#786343',
            0.7,
          );
        }
        line(
          [
            [lo + 5, -r * 0.6],
            [-17, -r * 0.4],
            [-7, -r * 0.6],
            [5, -r * 0.25],
            [hi - 4, -r * 0.5],
          ],
          drift ? '#e0d1ad' : burnt ? '#958262' : '#b0986a',
          0.9,
        );
        line(
          [
            [lo + 7, r * 0.5],
            [-13, r * 0.2],
            [2, r * 0.5],
            [hi - 5, r * 0.3],
          ],
          drift ? '#7e775d' : '#514c37',
          0.8,
        );
        if (fork)
          line(
            [
              [-9, -13],
              [-6, -8],
              [-3, -3],
              [5, -1],
            ],
            drift ? '#cdbd9b' : '#9f875c',
            0.7,
          );
      });
    }
    function splitFirewood(x, y, length = 36, tilt = 0) {
      craftAt(x, y, 1, () => {
        ctx.rotate(tilt);
        shaped('#675039', () => {
          ctx.moveTo(-length / 2, 2);
          ctx.lineTo(-length / 2 - 2, -2);
          ctx.lineTo(-length / 2 + 2, -6);
          ctx.quadraticCurveTo(0, -8, length / 2, -5);
          ctx.lineTo(length / 2 + 2, 3);
          ctx.quadraticCurveTo(0, 6, -length / 2, 2);
        });
        shaped(
          '#ac8758',
          () => {
            ctx.moveTo(-length / 2 + 1, -5);
            ctx.lineTo(-length / 2 + 5, -8);
            ctx.lineTo(length / 2 + 1, -6);
            ctx.lineTo(length / 2, -3);
            ctx.quadraticCurveTo(0, -5, -length / 2 + 1, -5);
          },
          0.5,
        );
        poly(
          [
            [length / 2, -6],
            [length / 2 + 5, -3],
            [length / 2 + 4, 3],
            [length / 2 - 2, 2],
            [length / 2 - 3, -2],
          ],
          '#d1b17c',
        );
        line(
          [
            [length / 2 + 1, -3],
            [length / 2, 0],
            [length / 2 + 2, 2],
          ],
          '#a08354',
          0.7,
        );
        for (const dy of [-1, 2])
          line(
            [
              [-length / 2 + 4, dy],
              [-5, dy - 1],
              [7, dy + 1],
              [length / 2 - 3, dy],
            ],
            '#413d2c',
            0.6,
          );
      });
    }
    function restingObject(x, surfaceY, width, paint) {
      fillOval(x, surfaceY, width, 1.25, '#473f32', 0.23);
      craftAt(x, surfaceY, 1, paint);
    }
    function tree(kind = 'sapling') {
      const willow = kind === 'willow',
        birch = kind === 'birch',
        pine = kind === 'pine',
        mangrove = kind === 'mangrove',
        fruit = kind === 'fruit';
      if (mangrove) {
        // Uneven prop roots descend from different trunk/branch heights into the mud.
        for (const [sx, sy, cx, cy, ex, ey, w] of [
          [-2, -21, -25, -9, -31, 12, 3.6],
          [3, -26, 22, -13, 29, 13, 3],
          [-1, -10, -14, 3, -18, 18, 3.8],
          [4, -17, 14, 0, 18, 20, 3.2],
          [-3, -7, -6, 6, -9, 17, 3],
          [2, -2, 6, 9, 8, 20, 2.4],
        ]) {
          shaped(
            '#736449',
            () => {
              ctx.moveTo(sx - w / 2, sy);
              ctx.quadraticCurveTo(cx - w, cy, ex - 1, ey);
              ctx.lineTo(ex + 1, ey);
              ctx.quadraticCurveTo(cx + w * 0.6, cy, sx + w / 2, sy);
            },
            0.6,
          );
        }
      }
      if (pine) {
        shaped('#7a6044', () => {
          ctx.moveTo(-7, 14);
          ctx.quadraticCurveTo(-3, 5, -3, -16);
          ctx.lineTo(0, -49);
          ctx.lineTo(3, -17);
          ctx.quadraticCurveTo(3, 5, 8, 14);
          ctx.lineTo(2, 11);
          ctx.lineTo(0, 14);
          ctx.lineTo(-3, 12);
        });
        line(
          [
            [-1, 10],
            [0, -7],
            [0, -29],
          ],
          '#ac9366',
          0.8,
        );
      } else naturalTrunk(false, birch);
      if (pine) {
        for (let i = 0; i < 4; i++) {
          const y = -36 + i * 9,
            w = 8 + i * 5;
          shaped(i % 2 ? '#55705a' : '#668164', () => {
            ctx.moveTo(0, y - 15);
            ctx.quadraticCurveTo(-w * 0.5, y - 3, -w, y + 1);
            ctx.lineTo(-w * 0.4, y);
            ctx.lineTo(-w * 0.2, y + 3);
            ctx.quadraticCurveTo(w * 0.6, y + 4, w, y);
            ctx.quadraticCurveTo(w * 0.4, y - 3, 0, y - 15);
          });
        }
      } else {
        foliage(-14, -22, 14, 15, willow ? '#6f8f6a' : '#648657');
        foliage(7, -31, 19, 15, willow ? '#799775' : '#74975e');
        foliage(18, -18, 12, 13, '#527d58');
        if (willow)
          for (const dx of [-24, -14, -3, 11, 24]) {
            ctx.strokeStyle = '#8ba67b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(dx, -27);
            ctx.quadraticCurveTo(dx + 6, -11, dx + 3, 4);
            ctx.stroke();
          }
        if (fruit)
          for (const [x, y] of [
            [-18, -25],
            [-5, -36],
            [13, -29],
            [20, -20],
          ]) {
            line(
              [
                [x, y - 4],
                [x, y],
              ],
              '#6a6545',
              0.7,
            );
            oval(x, y, 2.5, 3, '#c8885a');
          }
      }
      if (birch)
        for (const y of [-20, -10, 2])
          line(
            [
              [-2, y],
              [2, y - 1],
            ],
            '#696b60',
            1.3,
          );
    }
    // Keep each animal a self-contained layer for the Pixi walking poses.
    function valeSheep(lamb) {
      for (const [x, foot, shade] of [[-7, -5, '#66594a'], [7, 10, '#66594a'], [-11, -12, '#a79679'], [9, 7, '#a79679']]) {
        const y = shade === '#66594a' ? 9 : 11;
        line([[x, 0], [foot - 0.5, 6], [foot, y]], ink, 3.6);
        line([[x, 0], [foot - 0.5, 6], [foot, y - 1]], shade, 2);
        softPoly([[foot-1.6,y-1],[foot+1,y-1],[foot+2,y+1],[foot-1.5,y+1]],'#423931',.6);
      }
      shaped('#c8bda1',()=>{
        ctx.moveTo(-14,-11);ctx.quadraticCurveTo(-22,-10,-18,-4);ctx.quadraticCurveTo(-14,-3,-14,-11);
      },.9);
      shaped(lamb?'#f5eacb':'#e3d6b6',()=>{
        ctx.moveTo(-15,-10);
        ctx.bezierCurveTo(-16,-15,-11,-18,-7,-17);
        ctx.quadraticCurveTo(-3,-21,2,-18);
        ctx.quadraticCurveTo(8,-20,11,-16);
        ctx.bezierCurveTo(18,-15,17,-10,15,-6);
        ctx.quadraticCurveTo(17,0,12,2);
        ctx.quadraticCurveTo(10,6,5,4);
        ctx.quadraticCurveTo(1,7,-4,4);
        ctx.quadraticCurveTo(-10,6,-12,2);
        ctx.bezierCurveTo(-17,1,-18,-6,-15,-10);
      },1.35);
      // Soft fleece scallops share a single outline and a shaded underbelly.
      ctx.fillStyle='#aa9775';
      ctx.beginPath();ctx.moveTo(-15,-5);ctx.quadraticCurveTo(-12,0,-8,-2);
      ctx.quadraticCurveTo(-4,1,0,-1);ctx.quadraticCurveTo(5,1,9,-4);
      ctx.lineTo(12,0);ctx.quadraticCurveTo(9,5,5,3);ctx.quadraticCurveTo(1,6,-4,3);
      ctx.quadraticCurveTo(-11,5,-15,-5);ctx.fill();
      for(const [x,y] of [[-10,-12],[-3,-15],[5,-14],[-6,-7],[1,-9]]){
        ctx.beginPath();ctx.arc(x,y,2.7,3.5,5.8);ctx.strokeStyle='#fff4d4';ctx.lineWidth=1.4;ctx.stroke();
      }
      ctx.save();ctx.translate(13,lamb?-10:-9);ctx.rotate(lamb?-.18:.18);
      shaped('#594a3e',()=>{ctx.moveTo(1,-5);ctx.quadraticCurveTo(10,-10,8,-6);ctx.lineTo(4,-2);},1);
      shaped(lamb?'#877360':'#645447',()=>{
        ctx.moveTo(-4,-5);ctx.quadraticCurveTo(2,-9,5,-4);ctx.lineTo(9,3);
        ctx.quadraticCurveTo(9,8,4,8);ctx.quadraticCurveTo(-3,7,-4,1);
      },1.25);
      shaped('#a08a72',()=>{ctx.moveTo(-3,-3);ctx.quadraticCurveTo(-12,-5,-9,0);ctx.quadraticCurveTo(-5,2,-3,-3);},1);
      shaped('#f1e5c8',()=>{ctx.moveTo(-5,-4);ctx.quadraticCurveTo(-6,-9,-2,-8);
        ctx.quadraticCurveTo(2,-11,4,-7);ctx.quadraticCurveTo(8,-4,3,-4);ctx.quadraticCurveTo(0,-1,-5,-4);},.9);
      oval(2,-1,1.25,1.35,'#211f1b');
      ctx.fillStyle='#fff4d4';ctx.fillRect(1.5,-1.8,.8,.8);
      oval(6,5,3.2,2.3,'#a89278');
      line([[7,4],[8,4.4]],ink,1.1);
      ctx.restore();
    }
    // The visible face and end grain share a rim on tanks, wells and buckets.
    function roundCourse(x, y, r, depth, h, body, top) {
      shaped(
        body,
        () => {
          ctx.moveTo(x - r, y);
          ctx.lineTo(x - r, y + h);
          ctx.bezierCurveTo(x - r, y + h + depth * 1.33, x + r, y + h + depth * 1.33, x + r, y + h);
          ctx.lineTo(x + r, y);
        },
        0.95,
      );
      oval(x, y, r, depth, top);
    }
    // Front elevation. Both eaves share the support line and the ridge
    // is centered on the frame, even for the narrower well canopy.
    function pitchedAwning(w, y, rise, light, dark) {
      const top = y - rise,
        ridge = w - rise * 0.84;
      softRect(-w + 2, y - 1, w * 2 - 4, 4, '#513e34', 0.8);
      poly(
        [
          [-w, y],
          [-ridge, top],
          [ridge, top],
          [w, y],
        ],
        dark,
      );
      const rows = Math.round(rise / 5);
      for (let j = 0; j < rows; j++) {
        const upper = top + (rise * j) / rows,
          lower = top + (rise * (j + 1)) / rows;
        const width = ridge + ((w - ridge) * j) / rows;
        for (let x = -Math.floor(width / 10) * 10 + (j % 2 ? 5 : 0); x < width - 1; x += 10) {
          if (x <= -width + 1) continue;
          line(
            [
              [x, upper],
              [x, lower],
            ],
            '#241d285e',
            0.8,
          );
        }
        if (j)
          line(
            [
              [-width, upper],
              [width, upper],
            ],
            '#2923319c',
            1,
          );
        line(
          [
            [-width, upper + 0.8],
            [width, upper + 0.8],
          ],
          '#f5dfba44',
          0.7,
        );
      }
      for (const side of [-1, 1]) {
        line(
          [
            [side * ridge, top],
            [side * w, y],
          ],
          ink,
          2.7,
        );
        line(
          [
            [side * ridge, top],
            [side * w, y],
          ],
          light,
          1.3,
        );
      }
      line(
        [
          [-w, y],
          [w, y],
        ],
        ink,
        2.5,
      );
      line(
        [
          [-w, y - 0.7],
          [w, y - 0.7],
        ],
        '#be996d',
        1,
      );
      line(
        [
          [-ridge - 1, top],
          [ridge + 1, top],
        ],
        ink,
        3.2,
      );
      line(
        [
          [-ridge - 1, top],
          [ridge + 1, top],
        ],
        '#c5a67a',
        1.5,
      );
    }
    function drawWell() {
      const roof = ['#9a5838', '#657367', '#546676', '#855338', '#595875'][region] || '#83634a';
      for (let j = 1; j >= 0; j--) {
        roundCourse(0, -5 + j * 7, 22, 7, 7, j ? '#7d7969' : '#9a9886', '#ada88e');
        for (let x = -18 + 5 * j; x < 22; x += 10) {
          const y = -5 + j * 7 + 7 * Math.sqrt(1 - (x * x) / 484);
          line(
            [
              [x, y],
              [x, y + 6],
            ],
            '#534f43',
            0.9,
          );
        }
      }
      roundCourse(0, -8, 24, 8, 4, '#9b9480', '#c2b99d');
      oval(0, -8, 17, 5.4, '#233d3e');
      fillOval(0, -7, 14, 3.4, '#406665');
      line(
        [
          [-11, -7],
          [-5, -6],
        ],
        '#91b5a4',
        0.8,
      );
      for (let x of [-24, 24]) {
        timber([x, 5], [x, -40], 4.6, '#885d3a');
        timber([x, -28], [x * 0.55, -40], 2.5);
        softRect(x - 3, 0, 6, 7, '#595e55', 1);
      }
      timber([-26, -24], [29, -24], 3.5);
      softRect(-8, -29, 16, 10, '#91663b', 2);
      for (let x = -6; x <= 5; x += 2)
        line(
          [
            [x, -28],
            [x, -20],
          ],
          '#dabc83',
          1,
        );
      line(
        [
          [0, -22],
          [0, -7],
        ],
        '#ddc691',
        1.5,
      );
      timber([29, -24], [31, -16], 2.2);
      oval(31, -15, 2.5, 2, '#b89b69');
      pitchedAwning(32, -40, 14, '#b0875e', roof);
      roundCourse(20, 7, 6, 2.5, 8, '#88603c', '#493e31');
      line(
        [
          [14, 8],
          [16, 2],
          [22, 2],
          [26, 8],
        ],
        '#c4b086',
        1.4,
      );
      line(
        [
          [14, 12],
          [20, 14],
          [26, 12],
        ],
        '#454940',
        1.4,
      );
    }
    function volcanicVent() {
      softPoly(
        [
          [-26, 8],
          [-16, -2],
          [2, -6],
          [17, -3],
          [26, 8],
          [11, 13],
          [-14, 12],
        ],
        '#514c58',
        2,
      );
      for (let j = 0; j < 8; j++) {
        const q = (a, r) => [Math.cos(a) * r, 3 + Math.sin(a) * r * 0.4];
        let a = (j * Math.PI) / 4,
          b = a + Math.PI / 4;
        poly(
          [q(a, 10), q(a, 18 + (j % 3)), q(b, 18 + ((j + 1) % 3)), q(b, 10)],
          ['#736876', '#8b7980', '#6c6470'][j % 3],
        );
      }
      oval(0, 3, 11, 4, '#302b36');
      fillOval(-1, 3, 7, 2, '#9e6245', 0.67);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-6 + i * 3, 4);
        ctx.bezierCurveTo(-12 + i * 3, -13, 12 + i * 3, -14, -2 + i * 5, -29);
        ctx.bezierCurveTo(-9 + i * 3, -38, -1 + i * 6, -46, 13 + i * 6, -48);
        ctx.bezierCurveTo(-1 + i * 7, -36, 14 + i * 5, -31, 10 + i * 3, -22);
        ctx.bezierCurveTo(12 + i * 3, -14, -2 + i * 3, -9, 1 + i * 3, 4);
        const mist = ctx.createLinearGradient(0, 4, 0, -48);
        mist.addColorStop(0, '#ece1c548');
        mist.addColorStop(0.45, '#c3c6c529');
        mist.addColorStop(1, '#bdbac900');
        ctx.fillStyle = mist;
        ctx.fill();
      }
    }
    function waterTower() {
      const small = e.id === 'ash-refuge-water-tower',
        city = e.id === 'crownwatch-water-tower';
      const color = small ? '#527975' : city ? '#506b79' : '#64617a';
      ctx.save();
      ctx.scale(small ? 0.89 : 1, small ? 0.81 : city ? 1.08 : 0.96);
      blockwork(-22, -13, 44, 26, '#787480', 6);
      for (let x of [-17, 17]) {
        blockwork(x - 5, -55, 10, 63, '#8e8c95', 7);
        softRect(x - 7, 4, 14, 8, '#686878', 1);
        timber([x, -32], [-x, -52], 3, '#555360');
      }
      softRect(-8, -9, 16, 22, '#393946', 2);
      for (let x of [-5, 0, 5])
        line(
          [
            [x, -6],
            [x, 11],
          ],
          '#847568',
          1.3,
        );
      softRect(-30, -59, 60, 7, '#676477', 1);
      roundCourse(0, -94, 28, 8, 33, color, '#838b92');
      for (let x = -24; x < 28; x += 8) {
        let d = 8 * Math.sqrt(1 - (x * x) / 784);
        line(
          [
            [x, -94 + d],
            [x, -61 + d],
          ],
          '#393a4799',
          1,
        );
      }
      for (let y of [-91, -78, -66]) {
        for (let [c, w] of [
          [ink, 4],
          ['#b4a787', 2.3],
        ]) {
          ctx.beginPath();
          ctx.moveTo(-28, y);
          ctx.bezierCurveTo(-28, y + 10.6, 28, y + 10.6, 28, y);
          ctx.strokeStyle = c;
          ctx.lineWidth = w;
          ctx.stroke();
        }
      }
      oval(0, -94, 31, 9, '#494556');
      for (let j = 0; j < 8; j++) {
        let p = (t) => [31 * Math.cos((t * Math.PI) / 8), -94 + 8 * Math.sin((t * Math.PI) / 8)];
        poly(
          [[0, -111], p(j), p(j + 1)],
          ['#595668', '#656277', '#777483', '#888490', '#9c969c', '#aaa1a1', '#918c95', '#797386'][j],
        );
      }
      oval(0, -110, 4, 2, '#c6a777');
      if (city) {
        softRect(-5, -119, 10, 9, '#888491', 1);
        poly(
          [
            [-8, -118],
            [0, -125],
            [8, -118],
          ],
          '#b09679',
        );
      }
      for (let [c, w] of [
        [ink, 6],
        ['#b28c60', 3.5],
      ])
        line(
          [
            [23, -66],
            [24, -41],
            [32, -33],
            [32, 7],
          ],
          c,
          w,
        );
      for (let y of [-42, -22, 4]) softRect(28 + (y === -42 ? -8 : 0), y, 8, 4, '#756759', 1);
      oval(32, -13, 5, 5, '#814836');
      oval(32, -13, 2, 2, '#cfb683');
      ctx.restore();
    }
    function utilityHouse(inlet) {
      const roof = inlet ? '#47666f' : '#625c6c';
      ctx.save();
      ctx.translate(4.5, 0);
      blockwork(-37, -27, 65, 41, '#817d88', 7, true);
      softRect(-38, 10, 67, 5, '#615f69', 1);
      for (let x of [-34, 25]) softRect(x - 3, -26, 6, 38, '#686573', 1);
      softRect(-26, -21, 23, 35, '#3e3d49', 2);
      boards(-23, -18, 17, 30, '#694d3e');
      for (let y of [-14, 6]) timber([-23, y], [-9, y], 1.8, '#55545a');
      oval(-9, -3, 1.5, 1.5, '#d6b476');
      softRect(3, -18, 16, 15, '#413f45', 1);
      softRect(5, -16, 12, 11, inlet ? '#7caaa8' : '#d7a86d', 1);
      line(
        [
          [11, -16],
          [11, -5],
        ],
        ink,
        1.2,
      );
      line(
        [
          [5, -11],
          [17, -11],
        ],
        ink,
        1.2,
      );
      softRect(-28, 12, 28, 5, '#aaa49c', 1);
      ctx.restore();
      pitchedAwning(40, -29, 19, '#88818b', roof);
      oval(29, -8, 6, 6, '#524e52');
      for (let [c, w] of [
        [ink, 10],
        ['#95816e', 7],
      ])
        line(
          [
            [29, -8],
            [29, 1],
            [42, 6],
            [42, 12],
          ],
          c,
          w,
        );
      oval(42, 12, 7, 4, '#a29c92');
      oval(42, 12, 5, 2, '#30333b');
    }
    function loadingBay() {
      blockwork(-39, 8, 78, 10, '#777481', 5, true);
      poly(
        [
          [-39, 8],
          [-37, 0],
          [37, 0],
          [39, 8],
        ],
        '#96897d',
      );
      for (let x of [-34, 34]) {
        timber([x, 8], [x, -29], 4, '#716455');
        timber([x, -13], [x * 0.57, -29], 3, '#966f46');
        softRect(x - 3, 2, 6, 7, '#545263', 1);
      }
      timber([-37, -27], [37, -27], 5, '#706455');
      pitchedAwning(44, -31, 16, '#8b8080', '#595b71');
      crateBody(-20, 7, 0.52);
      crateBody(20, 7, 0.49);
      oval(0, -22, 4, 4, '#967955');
      line(
        [
          [1, -22],
          [1, -7],
          [-3, -5],
          [-5, -8],
        ],
        '#d3b582',
        1.6,
      );
    }
    function waterHatch() {
      roundCourse(0, 0, 13, 6, 3, '#525160', '#85838a');
      oval(0, 0, 10, 4, '#474b54');
      for (let x = -6; x <= 6; x += 4)
        line(
          [
            [x, -3],
            [x, 3],
          ],
          '#979895',
          1.4,
        );
    }
    function craftedDecoration(kind) {
      switch (kind) {
        case 'wolf-den':
          // The Packhold scenery has its own instance ID, unlike the landmark.
          return craftedLandmark(kind);
        case 'rope-coil':
          // Stacked hemp loops with a loose end trailing along the shore.
          for (const [color, width] of [['#493b2a', 4], ['#bf975e', 2.4]]) {
            line([[7, 3], [14, 6], [20, 4], [24, 5]], color, width);
          }
          for (const y of [2, 0, -2]) {
            for (const [color, width] of [['#59432e', 4], ['#c29b64', 2.6], ['#e1c48c', 0.8]]) {
              ctx.beginPath();
              ctx.ellipse(0, y, 11, 5, 0, 0, Math.PI * 2);
              ctx.strokeStyle = color;
              ctx.lineWidth = width;
              ctx.stroke();
            }
          }
          for (const x of [-5, -3]) line([[x, 2], [x + 1, 8]], '#785335', 1.5);
          break;
        case 'vale-working-mill': {
          // A two-storey timber mill reuses the Vale workshop's approved
          // materials and joinery. Its bank-side wheel does not paint water.
          blockwork(-66, -4, 126, 28, '#969982', 11);
          craftAt(3, -22, 1.8, () => settlementBuilding('vale-workshop'));
          boards(-35, -88, 62, 30, '#bfaa7e');
          for (const x of [-34, -4, 26]) timber([x, -88], [x, -59], 4, '#73563b');
          poly(
            [
              [-48, -87],
              [-9, -119],
              [43, -88],
            ],
            '#a17b51',
            '#654d37',
            2,
          );
          timber([-9, -119], [43, -88], 3, '#cab384');
          rect(-16, -83, 17, 20, '#473d30');
          timber([-77, 1], [-42, 1], 7, '#72563d');
          const wheelX = -72,
            wheelY = -1,
            radius = 29;
          oval(wheelX, wheelY, radius, radius, '#69513c');
          oval(wheelX, wheelY, radius - 5, radius - 5, '#303c34');
          for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6;
            timber(
              [wheelX, wheelY],
              [wheelX + Math.cos(a) * 25, wheelY + Math.sin(a) * 25],
              2.7,
              '#c1a477',
            );
            craftAt(wheelX + Math.cos(a) * 28, wheelY + Math.sin(a) * 28, 1, () => {
              ctx.rotate(a);
              rect(-3, -6, 6, 12, '#9a7c55');
            });
          }
          oval(wheelX, wheelY, 5, 5, '#b6aa8b');
          boards(29, 11, 34, 9, '#a78a61');
          for (const x of [35, 47]) {
            oval(x, 2, 6, 10, '#c0b18b');
            timber([x - 4, -2], [x + 4, -2], 1.5);
          }
          break;
        }
        case 'mill-sluice':
          blockwork(-26, 4, 52, 12, '#898d77', 9);
          for (const x of [-22, 19]) timber([x, -18], [x, 15], 5);
          boards(-20, -12, 39, 20, '#ab9066');
          timber([-27, -18], [27, -18], 4);
          timber([0, -27], [0, 0], 3, '#686c5c');
          break;
        case 'fruit-cellar':
          orchardCellar(false);
          break;
        case 'estate-scaffold':
          for (const x of [-32, 28]) timber([x, -67], [x, 21], 5);
          for (const y of [-55, -22, 10]) {
            timber([-36, y], [33, y], 4);
            timber([-30, y], [27, y - 28], 3);
          }
          boards(-39, -31, 78, 8, '#aa9268');
          blockwork(-25, 9, 50, 18, '#93957f', 10);
          break;
        case 'frontier-grain-silo': {
          // Raised dry store. Its loading doors face the walkable apron.
          const face=(points,fill)=>poly(points,fill);
          face([[-69,-4],[8,22],[68,2],[68,-12],[-69,-19]],'#746559');
          face([[8,14],[68,-6],[68,-60],[39,-86],[8,-43]],'#755538');
          face([[-69,-12],[8,14],[8,-43],[-69,-69]],'#ab7950');
          for(let i=0;i<9;i++){
            const x=-65+8*i;
            timber([x,x/3+10],[x,x/3-45],5,i%3?'#bd9160':'#cca06b');
          }
          for(let i=0;i<6;i++)line([[10,6-i*8],[66,-13-i*8]],'#4f3f32',1);
          face([[-52,-7],[-10,7],[-10,-36],[-52,-50]],'#59422e');
          for(const x of [-50,-30]){
            face([[x,x/3+8],[x+18,x/3+14],[x+18,x/3-24],[x,x/3-30]],'#875530');
            timber([x,x/3+7],[x+17,x/3-23],3,'#c69961');
          }
          face([[-76,-68],[-40,-113],[39,-86],[6,-40]],'#7c4634');
          for(let i=1;i<6;i++)line([[-76+6*i,-68-7.5*i],[6+5.5*i,-40-7.7*i]],'#583e35',1.5);
          line([[-76,-68],[6,-40],[39,-86],[74,-57]],'#edd09b',3);
          line([[-40,-113],[39,-86]],'#c69469',3);
          for(const x of [27,34,41,48])timber([x,-43],[x,-57],3,'#413a2c');
          line([[-69,-11],[8,15],[68,-5]],'#543c2a',3);
          for(const x of [-66,21,34])sack(x,x<0?-2:21-x/3,.92);
          break;
        }
        case 'frontier-civic-fountain':
          // Low stave cistern, iron hoops and a hand pump for the flight yard.
          oval(0,8,49,14,'#33291e55');
          softRect(-43,-18,86,21,'#684834',1);
          oval(0,2,43,13,'#765137');
          for(let x=-40;x<=40;x+=8){
            const y=12*Math.sqrt(1-(x/43)**2);
            timber([x,y],[x,y-19],6,x%16?'#976e47':'#af8252');
          }
          for(const h of [-15,-3]){
            ctx.strokeStyle='#434544';ctx.lineWidth=3;
            ctx.beginPath();ctx.ellipse(0,h,43,13,0,0,Math.PI);ctx.stroke();
          }
          oval(0,-19,45,15,'#d1a670');
          oval(0,-19,40,12,'#49382b');
          oval(0,-17,38,10,'#487376');
          oval(-7,-18,20,4,'#629295');
          timber([-29,-21],[-29,-55],8,'#485657');
          timber([-29,-47],[-13,-47],5,'#687975');
          timber([-13,-47],[-13,-41],4,'#485657');
          timber([-30,-56],[-49,-44],4,'#805638');
          oval(-29,-55,5,4,'#bda069');
          break;
        case 'direwolf-kennel':
          nest(0, 3, 1.25);
          softPoly(
            [
              [-28, 3],
              [-24, 12],
              [-12, 15],
              [9, 13],
              [25, 7],
            ],
            '#82938a',
            4,
          );
          for (const x of [-10, 8]) {
            oval(x, 8, 3, 2, '#687c71');
            for (const dx of [-2, 0, 2]) fillOval(x + dx, 5, 1, 1, '#687c71');
          }
          break;
        case 'rider-tack-rack':
        case 'flight-harness-station':
          for (const x of [-24, 24]) timber([x, 14], [x, -34], 4);
          timber([-26, -29], [26, -29], 5);
          shaped('#7e5c43', () => {
            ctx.moveTo(-19, -29);
            ctx.quadraticCurveTo(-11, -44, -6, -34);
            ctx.quadraticCurveTo(2, -27, 12, -36);
            ctx.quadraticCurveTo(19, -40, 22, -28);
            ctx.lineTo(12, -15);
            ctx.quadraticCurveTo(-2, -11, -14, -17);
          });
          line(
            [
              [-13, -27],
              [-8, -20],
              [10, -20],
              [16, -27],
            ],
            '#c4a274',
            1.2,
          );
          for (const x of [-16, 16]) {
            line(
              [
                [x, -21],
                [x, 5],
              ],
              '#b39061',
              2,
            );
            oval(x, 7, 5, 4, '#8c9990');
            oval(x, 6, 2.5, 2, '#d3c8a3');
          }
          if (kind === 'flight-harness-station') {
            chainLinks(-10, 11, 4);
            softRect(-6, -29, 12, 5, '#9f8a65', 1);
          } else {
            line(
              [
                [2, -19],
                [7, 8],
                [2, 11],
              ],
              '#493e33',
              2,
            );
            oval(1, -30, 1, 1, gold);
          }
          break;
        case 'rider-bunk':
        case 'bunk':
          bed();
          break;
        case 'torch':
          timber([0, 15], [0, -6], 4, '#72654d');
          for (const y of [-4, 0, 4])
            line(
              [
                [-2, y],
                [2, y + 1],
              ],
              '#c1aa78',
              1.2,
            );
          softRect(-4, -9, 8, 7, '#4d4640', 1);
          flame(0, -7, 0.65);
          break;
        case 'estate-rug':
          softPoly(
            [
              [-42, -4],
              [8, -20],
              [45, -5],
              [-4, 12],
            ],
            '#563446',
            3,
          );
          softPoly(
            [
              [-35, -4],
              [8, -16],
              [37, -5],
              [-4, 8],
            ],
            '#8b5460',
            2,
          );
          line(
            [
              [-32, -3],
              [7, -14],
              [33, -5],
              [-4, 6],
              [-32, -3],
            ],
            '#cdb07d',
            1.5,
          );
          for (let x = -26; x < 28; x += 7)
            line(
              [
                [x, -4],
                [x + 9, -1],
              ],
              '#aa7974',
              0.6,
            );
          for (const x of [-34, -25, -16, -7]) {
            const y = -4 + ((x + 42) * 16) / 38;
            line(
              [
                [x, y],
                [x - 2, y + 2],
              ],
              '#c4aa7b',
              0.8,
            );
          }
          break;
        case 'estate-hearth':
          hearth();
          blockwork(-32, -39, 64, 7, '#a08b80', 7);
          break;
        case 'estate-lounge':
          for (const x of [-23, 23]) timber([x, 5], [x, 15], 4, '#68513c');
          softRect(-28, -26, 56, 24, '#5e3f50', 7);
          softRect(-22, -20, 44, 15, '#8c6270', 5);
          softRect(-28, -10, 56, 20, '#765160', 5);
          for (const x of [-15, 9]) softRect(x - 9, -9, 22, 14, '#a47a81', 4);
          for (const x of [-26, 26]) softRect(x - 5, -15, 10, 24, '#674657', 4);
          line(
            [
              [-20, -19],
              [20, -19],
            ],
            '#c9ac7e',
            1,
          );
          line(
            [
              [0, -7],
              [0, 4],
            ],
            '#65474e',
            0.8,
          );
          break;
        case 'coffin':
          poly(
            [
              [-17, -16],
              [-10, -26],
              [10, -26],
              [18, -15],
              [15, 15],
              [-15, 15],
            ],
            '#747b70',
          );
          poly(
            [
              [18, -15],
              [24, -19],
              [20, 11],
              [15, 15],
            ],
            '#525f55',
          );
          poly(
            [
              [-14, -16],
              [-8, -23],
              [8, -23],
              [14, -14],
              [12, 11],
              [-12, 11],
            ],
            '#a0a58e',
          );
          line(
            [
              [-7, -12],
              [7, -12],
            ],
            '#626d60',
            1.7,
          );
          line(
            [
              [0, -20],
              [0, 4],
            ],
            '#626d60',
            1.7,
          );
          for (const y of [-8, 7]) softRect(12, y, 5, 3, '#776d59', 0.6);
          break;
        case 'bones':
        case 'bone-pile':
          fillOval(0, 8, 22, 5, '#526151', 0.15);
          skull(-8, -3, kind === 'bones' ? 6 : 8);
          for (const [x, y, ang] of [
            [8, 4, 0.6],
            [12, 2, -0.5],
            [-7, 9, 0.1],
          ])
            craftAt(x, y, 1, () => {
              ctx.rotate(ang);
              shaped(bone, () => {
                ctx.moveTo(-8, -1);
                ctx.quadraticCurveTo(-12, -5, -12, 0);
                ctx.quadraticCurveTo(-13, 5, -8, 2);
                ctx.lineTo(8, 2);
                ctx.quadraticCurveTo(13, 5, 12, 0);
                ctx.quadraticCurveTo(12, -5, 8, -1);
              });
            });
          if (kind === 'bone-pile')
            for (const y of [0, 4, 8])
              line(
                [
                  [12, y],
                  [20, y + 2],
                  [25, y],
                ],
                '#b8baa1',
                1.5,
              );
          break;
        case 'banner':
          flag();
          break;
        case 'crown-banner':
        case 'royal-flight-standard':
          flag(true);
          break;
        case 'shelf':
          boards(-26, -34, 52, 46, '#68543e');
          for (const y of [-19, 2, 13]) {
            boards(-28, y, 56, 4, '#a0855b', true);
            for (let i = 0, x = -21; x < 23; x += 6, i++) {
              const h = 10 + (i % 3) * 3;
              craftAt(x, y - 1, 1, () => {
                ctx.rotate(((i % 3) - 1) * 0.07);
                softRect(-2, -h, 5, h, ['#8b7562', '#697c77', '#a3936f'][i % 3], 0.8);
                line(
                  [
                    [-1, -h + 3],
                    [2, -h + 3],
                  ],
                  '#d0bd8e',
                  0.7,
                );
              });
            }
          }
          break;
        case 'water':
          pool();
          break;
        case 'rune':
          rockPiece(0, 5, 23, 24);
          line(
            [
              [-1, -16],
              [9, -5],
              [0, 5],
              [-10, -5],
              [-1, -16],
            ],
            '#4d6967',
            3,
          );
          line(
            [
              [-1, -16],
              [9, -5],
              [0, 5],
              [-10, -5],
            ],
            '#a8cfbb',
            1.1,
          );
          break;
        case 'crate':
          crateBody();
          break;
        case 'rail':
          for (const y of [-10, 0, 10]) timber([-28, y], [29, y], 5, '#756650');
          for (const x of [-14, 14]) {
            line(
              [
                [x, -20],
                [x, 18],
              ],
              '#735e4b',
              4,
            );
            line(
              [
                [x - 1, -20],
                [x - 1, 18],
              ],
              '#bbc0ab',
              1.2,
            );
            for (const y of [-10, 0, 10]) {
              softRect(x - 4, y - 2, 8, 4, '#6f7468', 0.5);
              oval(x + 2, y, 1, 1, '#c8c5a2');
            }
          }
          break;
        case 'crystal':
        case 'crystal-cluster':
          for (const [x, y, h, w] of [
            [-15, 6, 25, 7],
            [0, 9, 43, 9],
            [16, 6, 31, 7],
          ]) {
            poly(
              [
                [x - w, y],
                [x - w, y - h + 7],
                [x, y - h],
                [x + w, y - h + 8],
                [x + w, y],
              ],
              kind === 'crystal' ? '#83a6ae' : '#82758c',
            );
            poly(
              [
                [x, y - h],
                [x + w, y - h + 8],
                [x + w, y],
                [x, y - 3],
              ],
              kind === 'crystal' ? '#527c87' : '#594c72',
            );
            line(
              [
                [x - 3, y - h + 9],
                [x - 3, y - 5],
              ],
              kind === 'crystal' ? '#c6dada' : '#c6b7d4',
              1.1,
            );
            fillOval(x - 2, y - h + 12, 1, 2, '#e8d3e2', 0.8);
          }
          break;
        case 'chain':
          craftAt(0, -34, 1, () => {
            ctx.rotate(Math.PI / 2);
            chainLinks(0, 0, 8);
          });
          rockPiece(0, 14, 13, 6);
          oval(0, -34, 5, 3, '#87988a');
          break;
        case 'ember':
          coals();
          flame(2, 1, 0.35);
          break;
        case 'armor':
          timber([0, 14], [0, -37], 4);
          timber([-13, 14], [13, 14], 4);
          softPoly(
            [
              [-11, -27],
              [0, -31],
              [11, -27],
              [9, -6],
              [0, -2],
              [-9, -6],
            ],
            '#939f9c',
            3,
          );
          for (const side of [-1, 1])
            softPoly(
              [
                [side * 9, -26],
                [side * 17, -28],
                [side * 21, -21],
                [side * 16, -15],
                [side * 10, -17],
              ],
              '#acb5ab',
              2,
            );
          softRect(-8, -44, 16, 15, '#8b9b9a', 4);
          line(
            [
              [-6, -37],
              [6, -37],
            ],
            '#3d514f',
            2,
          );
          line(
            [
              [0, -25],
              [0, -8],
            ],
            '#d0ceb1',
            1,
          );
          break;
        case 'thorn-bed':
          if (region === 0 && e.greenwoodNest) {
            // Readable low bedding for Thornfang's woodland den: a dry leaf
            // pallet, woven timber edges and a folded hide, not a stone ring.
            oval(0, 10, 38, 12, '#253b2944');
            for (const y of [-7, 4, 12])
              line(
                [
                  [-29, y],
                  [27, y + 3],
                ],
                '#806b4c',
                4,
              );
            softPoly(
              [
                [-29, -3],
                [-15, -13],
                [15, -12],
                [29, 0],
                [13, 10],
                [-19, 7],
              ],
              '#9d9066',
              2,
            );
            softPoly(
              [
                [-18, -7],
                [7, -12],
                [24, 0],
                [-10, 3],
              ],
              '#b7a67f',
              1.5,
            );
            line(
              [
                [-16, 1],
                [6, 0],
                [22, 5],
              ],
              '#746b4d',
              1.1,
            );
            for (const x of [-27, -14, 6, 19, 30])
              line(
                [
                  [x, 12],
                  [x + 5, 7],
                  [x + 3, 2],
                ],
                '#667c4b',
                1.5,
              );
            break;
          }
          nest(0, 4, 1.2);
          for (const x of [-17, -5, 8, 18])
            craftAt(x, 2, 0.5, () => foliage(0, 0, 10, 7, '#6d8557'));
          break;
        case 'fang-trophy':
        case 'trophy-rack':
          for (const x of [-23, 23]) timber([x, 14], [x, -31], 4);
          timber([-26, -27], [26, -27], 4);
          for (const [x, h] of [
            [-20, 11],
            [-12, 15],
            [-4, 13],
            [5, 17],
            [13, 14],
            [21, 10],
          ]) {
            line(
              [
                [x, -25],
                [x, -18],
              ],
              '#c1ac76',
              1,
            );
            shaped(bone, () => {
              ctx.moveTo(x - 3, -18);
              ctx.quadraticCurveTo(x + 5, -18, x + 1, -18 + h);
              ctx.quadraticCurveTo(x, -12, x - 3, -18);
            });
          }
          break;
        case 'root-table':
          for (const side of [-1, 1]) {
            grownStem([side * 3, -4], [side * 10, 8], 8, '#6b583d');
            grownStem([side * 10, 8], [side * 21, 13], 4, '#746043');
          }
          oval(0, -7, 27, 9, '#97784e');
          oval(0, -10, 27, 8, '#b49868');
          oval(0, -10, 18, 4, '#ac8b5c');
          line(
            [
              [-17, -12],
              [3, -10],
              [15, -9],
            ],
            '#746247',
            0.9,
          );
          if (e.orchardTable) {
            // Open account book on the existing round table.
            softRect(-19, -17, 31, 13, '#774b34', 1);
            paper(-17, -16, 12);
            paper(-3, -16, 13);
            line([[-4,-16],[-4,-6]], '#856b4d', 1);
            oval(17,-10,3,2.5,'#41423a');
            line([[17,-11],[21,-22]], '#e5dab3', 1.8);
            break;
          }
          restingObject(-7, -10, 5, () => rimBowl(0, -10, 6, '#a8a68b', '#dbca9a'));
          bottle(12, -12, '#7c9587', 0.65);
          break;
        case 'warm-brazier':
        case 'dark-brazier':
          for (const x of [-13, 13]) timber([x, 3], [x + Math.sign(x) * 3, 16], 4, '#65665e');
          rimBowl(0, 0, 23, kind === 'dark-brazier' ? '#575060' : '#7d8172', '#4f423a');
          coals(0, -2, 0.8);
          flame(0, -4, 0.8, kind === 'dark-brazier');
          line(
            [
              [-19, 2],
              [0, 6],
              [19, 2],
            ],
            '#b3aa8d',
            1.4,
          );
          break;
        case 'treasure-hoard':
          for (let i = 0; i < 14; i++) {
            const x = (i % 5) * 10 - 20,
              y = Math.floor(i / 5) * 5 - 3;
            oval(x, y, 7, 2.6, '#a1874d');
            oval(x, y - 2, 7, 2.3, '#d7bc72');
            line(
              [
                [x - 3, y - 3],
                [x + 2, y - 3],
              ],
              '#f2d590',
              0.8,
            );
          }
          sack(22, 4, 0.65, '#7d6751');
          oval(22, -2, 4, 2, '#d6b76f');
          break;
        case 'boss-chest':
          chest();
          break;
        case 'mire-pool':
          pool();
          craftAt(-24, 0, 0.6, () => grassTuft(0, 4, true));
          craftAt(25, 2, 0.5, () => grassTuft(0, 4, true));
          break;
        case 'fish-rack':
        case 'drying-rack':
        case 'carcass-rack':
          for (const x of [-25, 25]) timber([x, 14], [x, -31], 4);
          timber([-28, -29], [28, -29], 4);
          for (const [x, y] of [
            [-16, -22],
            [0, -20],
            [16, -24],
          ]) {
            line(
              [
                [x, -29],
                [x, y],
              ],
              '#bda779',
              1,
            );
            if (e.regionalDistrict === 'archive-relief' && kind === 'drying-rack') {
              // Pages pegged at the top, with ink ruling still legible when dry.
              poly([[x-6,y],[x+6,y],[x+7,y+17],[x+3,y+21],[x-6,y+20]], '#d6ccab');
              softRect(x-2,y-3,4,5,'#835e41',0.8);
              for (const row of [5,9,13])
                line([[x-4,y+row],[x+(row===13?1:4),y+row]], '#686958', 1.2);
              oval(x+3,y+16,1.6,1.6,'#954e37');
            } else if (kind === 'drying-rack') {
              shaped('#bdad86', () => {
                ctx.moveTo(x - 5, y);
                ctx.quadraticCurveTo(x, y + 3, x + 6, y);
                ctx.lineTo(x + 8, y + 19);
                ctx.quadraticCurveTo(x, y + 23, x - 7, y + 18);
              });
              line(
                [
                  [x - 2, y + 4],
                  [x - 3, y + 17],
                ],
                '#837d64',
                0.8,
              );
            } else {
              shaped(kind === 'carcass-rack' ? '#a47762' : '#93a28f', () => {
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo(x + 9, y + 8, x + 4, y + 18);
                ctx.lineTo(x + 8, y + 24);
                ctx.lineTo(x - 2, y + 22);
                ctx.lineTo(x, y + 18);
                ctx.quadraticCurveTo(x - 8, y + 8, x, y);
              });
              line(
                [
                  [x - 3, y + 7],
                  [x + 3, y + 9],
                ],
                '#4b695f',
                0.8,
              );
              if (kind === 'fish-rack') oval(x, y + 5, 1, 1, '#384f48');
            }
          }
          if (kind === 'fish-rack' && e.regionalDistrict === 'camp-work') {
            // A mending net and cork floats distinguish the working rack.
            const rope = '#b9a677';
            for (const x of [-27,-21,-15,-9]) {
              line([[x,-24],[x+6,-14],[x+2,-3],[x+8,9]], rope, 1);
              oval(x,-25,2.6,3.4,'#c4874c');
            }
            for (const [x,y] of [[-27,-22],[-23,-15],[-24,-8],[-24,-2],[-20,6]])
              line([[x,y],[x+18,y+2]], rope, 1.2);
          }
          break;
        case 'reed-nest':
        case 'mud-nest':
          nest(0, 4, 1.1, true);
          for (const x of [-23, 20]) craftAt(x, 3, 0.45, () => grassTuft(0, 4, true));
          break;
        case 'shell-hoard':
          for (const [x, y, r] of [
            [-15, 4, 9],
            [3, 7, 10],
            [15, 0, 7],
            [-2, -5, 7],
          ]) {
            shaped('#c5b992', () => {
              ctx.moveTo(x - r, y);
              ctx.quadraticCurveTo(x - r, y - r, x, y - r);
              ctx.quadraticCurveTo(x + r, y - r, x + r, y);
              ctx.lineTo(x + 2, y + 4);
              ctx.lineTo(x - 2, y + 4);
            });
            for (const dx of [-0.6, 0, 0.6])
              line(
                [
                  [x, y + 3],
                  [x + r * dx, y - r + 2],
                ],
                '#8d987d',
                0.8,
              );
          }
          break;
        case 'drift-seat':
          for (const side of [-1, 1]) {
            grownStem([side * 16, 0], [side * 21, 14], 6, '#92836b');
            grownStem([side * 17, 6], [side * 9, 14], 3, '#988a70');
          }
          shaped('#b4a183', () => {
            ctx.moveTo(-29, -3);
            ctx.quadraticCurveTo(-10, -9, 28, -5);
            ctx.lineTo(25, 2);
            ctx.quadraticCurveTo(-9, 5, -28, 3);
          });
          line(
            [
              [-21, -1],
              [-7, -3],
              [20, -2],
            ],
            '#786e57',
            1,
          );
          break;
        case 'silver-ore-face':
        case 'copper-ore-face':
          rockPiece(0, 7, 28, 40);
          for (const [x, y] of [
            [-15, -10],
            [1, -21],
            [11, -3],
          ]) {
            line(
              [
                [x - 5, y - 5],
                [x, y],
                [x - 3, y + 6],
                [x + 6, y + 10],
              ],
              kind === 'silver-ore-face' ? '#d2d4c0' : '#679782',
              3,
            );
            line(
              [
                [x - 5, y - 5],
                [x, y],
                [x - 3, y + 6],
                [x + 6, y + 10],
              ],
              kind === 'silver-ore-face' ? '#ecebd8' : '#c48a63',
              1.4,
            );
          }
          break;
        case 'copper-sort-samples':
        case 'silver-sort-samples':
        case 'silver-die-tray':
          boards(-27, -8, 54, 21, '#867050');
          for (const x of [-10, 9]) timber([x, -7], [x, 11], 2);
          for (const [x, y] of [
            [-20, 1],
            [-13, 6],
            [-3, 2],
            [6, 7],
            [17, 1],
            [23, 6],
          ]) {
            if (kind === 'copper-sort-samples')
              poly(
                [
                  [x - 4, y],
                  [x - 2, y - 4],
                  [x + 4, y - 2],
                  [x + 3, y + 4],
                ],
                '#ba8963',
              );
            else if (kind === 'silver-sort-samples' && x < 8)
              poly(
                [
                  [x - 4, y],
                  [x - 2, y - 4],
                  [x + 5, y - 4],
                  [x + 4, y + 2],
                ],
                '#b8c3b8',
              );
            else {
              oval(x, y, 4, 2.5, '#889890');
              oval(x, y - 1.4, 4, 2, '#d3d6bf');
            }
          }
          if (kind === 'silver-die-tray') {
            softRect(-8, -21, 12, 16, '#7a8d86', 2);
            oval(-2, -21, 6, 3, '#b5c1af');
            craftAt(-2, -21, 0.18, () => {
              face(0, 0, '#a7b4a6');
              royalCrown(-8);
            });
          }
          break;
        case 'silver-refining-hearth':
          hearth(true);
          bottle(24, 3, '#9caeaa', 0.6);
          break;
        case 'crown-coin-vault':
          boards(-31, -46, 62, 59, '#66553d');
          poly(
            [
              [31, -46],
              [39, -51],
              [39, 7],
              [31, 13],
            ],
            '#3f463e',
          );
          for (const y of [-31, -12, 7]) {
            rect(-28, y - 12, 55, 14, '#303d37');
            for (const x of [-18, 0, 18]) {
              for (let j = 0; j < 3; j++) {
                oval(x, y - j * 3, 6, 2.4, '#99aaa4');
                line(
                  [
                    [x - 4, y - j * 3],
                    [x + 3, y - j * 3],
                  ],
                  '#d0d5c1',
                  0.7,
                );
              }
            }
            timber([-31, y + 4], [31, y + 4], 3);
          }
          for (const x of [-24, 24])
            line(
              [
                [x, -44],
                [x, 11],
              ],
              '#7f8f87',
              3,
            );
          line(
            [
              [-27, -39],
              [27, 4],
            ],
            '#cab98c',
            1.5,
          );
          oval(8, -13, 4, 4, '#9b5550');
          paper(19, -32, 13);
          break;
        case 'treasury-audit-counter':
          table(68);
          paper(-14, -17, 23);
          line(
            [
              [-21, -16],
              [-7, -20],
            ],
            '#524e3d',
            1,
          );
          for (const x of [-25, 22]) {
            oval(x, -9, 7, 2.5, '#80958f');
            oval(x, -12, 7, 2.5, '#c6d0c1');
          }
          timber([12, -14], [12, -43], 2.5);
          line(
            [
              [-2, -36],
              [26, -40],
            ],
            '#a7b5aa',
            2,
          );
          for (const [x, y] of [
            [0, -35],
            [24, -39],
          ]) {
            line(
              [
                [x, y],
                [x - 6, y + 13],
                [x + 6, y + 13],
                [x, y],
              ],
              '#7e8c7e',
              1,
            );
            oval(x, y + 14, 7, 2, '#9aa99b');
          }
          softRect(-34, -8, 10, 12, '#b2a384', 1);
          oval(-29, -3, 2, 2, '#a45c51');
          break;
        case 'sealed-crown-consignment':
          chest(true, 0.9);
          break;
        case 'highland-pay-station':
          craftAt(0, -10, 0.7, () => {
            human('worker');
            grip(-10, 1);
            grip(10, 1);
          });
          table(55);
          paper(-6, -14, 20);
          for (const x of [-20, -12, 17]) {
            oval(x, -8, 4, 2, '#73878a');
            oval(x, -11, 4, 2, '#cbd6cf');
          }
          break;
        case 'ore-sorting-bay':
          table(58);
          sack(-22, 2, 0.7);
          sack(23, 4, 0.8);
          timber([0, -12], [0, -40], 3);
          line(
            [
              [-20, -34],
              [20, -39],
            ],
            '#a4ada0',
            3,
          );
          oval(0, -37, 2, 2, '#d6cca6');
          for (const [x, y] of [
            [-19, -16],
            [19, -21],
          ]) {
            line(
              [
                [x, -35],
                [x - 7, y],
                [x + 7, y],
                [x, -35],
              ],
              '#9f9d81',
              0.8,
            );
            rimBowl(x, y, 8, '#8c9990', '#727669');
            rockPiece(x, y - 2, 4, 4);
            if (region === 2)
              line(
                [
                  [x - 3, y - 5],
                  [x + 2, y - 1],
                ],
                x < 0 ? '#d0d8c9' : '#a77c5a',
                1.8,
              );
          }
          break;
        case 'mint-workbench':
          table(52);
          for (const x of [-17, 17]) timber([x, -12], [x, -42], 5);
          timber([-21, -42], [21, -42], 5);
          line(
            [
              [0, -48],
              [0, -18],
            ],
            '#8b9690',
            5,
          );
          for (let y = -44; y < -17; y += 4)
            line(
              [
                [-3, y],
                [3, y - 2],
              ],
              '#d0c9a9',
              1,
            );
          softRect(-9, -22, 18, 7, '#666f68', 1);
          oval(0, -13, 8, 3, '#b7c0ae');
          timber([-11, -47], [12, -47], 3);
          break;
        case 'caravan-loading-bay':
          cartBody(true);
          crateBody(-39, 14.85, 0.55);
          break;
        case 'mine-supports':
          for (const x of [-24, 24]) {
            timber([x, 14], [x, -40], 7);
            rockPiece(x, 13, 7, 6);
            timber([x, -20], [x * 0.55, -37], 4);
            softRect(x - 4, -35, 8, 4, '#606e68', 0.5);
          }
          timber([-29, -40], [29, -40], 8);
          break;
        case 'mine-old-markings':
          rockPiece(0, 8, 24, 30);
          line(
            [
              [-10, -9],
              [0, -21],
              [10, -9],
              [0, 2],
              [-10, -9],
            ],
            '#515e57',
            2.6,
          );
          line(
            [
              [-10, -10],
              [0, -22],
              [10, -10],
            ],
            '#abb69a',
            0.8,
          );
          line(
            [
              [-12, 6],
              [12, 5],
            ],
            '#5c7165',
            1.3,
          );
          break;
        case 'mine-collapse':
          for (const [x, y, w, h] of [
            [-21, 8, 15, 16],
            [4, 11, 19, 24],
            [24, 11, 12, 11],
            [-6, 1, 10, 27],
          ])
            rockPiece(x, y, w, h);
          timber([-28, -17], [5, 11], 5);
          timber([6, -12], [23, 7], 4);
          line(
            [
              [-27, -17],
              [-29, -23],
              [-24, -21],
            ],
            '#c4a67b',
            1.2,
          );
          break;
        case 'ridge-supper':
          table(54);
          for (const x of [-13, 6])
            restingObject(x, -8, 6, () => rimBowl(0, -10, 7, '#bebba0', '#946f50'));
          bottle(20, -15, '#7f9688', 0.8);
          softRect(-5.5, -12, 5, 3, '#c5a76c', 1.2);
          break;
        case 'ridge-game-corner':
        case 'game-table':
          if (e.orchardTable) {
            poly([[12,15],[27,13],[31,17],[14,20]], '#e5d7af');
            line([[14,17],[28,15]], '#ae936a', 1);
            softRect(24,15,3,3,'#904a3a');
          }
          ledgerDesk(false, true);
          if (kind === 'ridge-game-corner') {
            stool(-32, 6);
            stool(32, 5);
          }
          break;
        case 'ridge-study':
        case 'scribe-desk':
          ledgerDesk();
          if (kind === 'ridge-study') {
            boards(-20, 2, 18, 10, '#816647');
            oval(-11, 6, 1.4, 1.4, gold);
            restingObject(-17.5, -8, 4, () => {
              rimBowl(0, -10, 4, '#9a987d', '#665b41');
              softRect(-1.5, -26, 3, 15, '#d0bc8d', 1);
              flame(0, -27, 0.16);
            });
          }
          break;
        case 'ridge-bed':
          timber([-27, -19], [27, -19], 7);
          for (const x of [-27, 27]) timber([x, -24], [x, 15], 5);
          bed(false);
          line(
            [
              [-23, -17],
              [23, -17],
            ],
            '#c1ab7e',
            1.2,
          );
          break;
        case 'crag-rest':
          softRect(-29, -9, 58, 22, '#84736b', 7);
          softRect(-22, -7, 43, 15, '#a09479', 6);
          line(
            [
              [-21, -5],
              [-19, 4],
              [17, 6],
            ],
            '#c3b690',
            1.1,
          );
          rimBowl(29, 9, 9, '#8e9b92', '#8aa399');
          break;
        case 'ridge-hearth':
          hearth();
          break;
        case 'weapon-rack':
          rack();
          break;
        case 'tool-rack':
        case 'farm-tool-rack':
          rack(true, kind === 'farm-tool-rack');
          if (kind === 'farm-tool-rack')
            line(
              [
                [-20, -32],
                [-20, -26],
              ],
              '#b5bbae',
              1.5,
            );
          break;
        // Crownwatch's civic court is made by residents and craftspeople:
        // maintained ceramic paving, useful stone seating and sheltered
        // greenery. These props are visual only, never water/heat sources.
        // Source-identical exterior props at the existing Foundry gate.
        // These are working receiving/shipping/exhaust features, not extra
        // entrances or claims of a completed city-wide heat network.
        case 'crown-foundry-yard-loading':
          loadingBay();
          break;
        case 'crown-foundry-yard-flue':
          blockwork(-32, 6, 64, 15, '#7a777c', 6);
          blockwork(-19, -41, 23, 51, '#777e80', 6);
          softRect(-17, -44, 21, 8, '#b0b3ae', 2);
          oval(-7, -47, 12, 5, '#55545b');
          line([[-19, -7], [25, -7]], '#a6a89d', 6);
          softRect(17, -12, 9, 13, '#787d77', 2);
          oval(23, -12, 5, 5, '#b8aa90');
          line([[23, -12], [25, -15]], '#60564d', 1);
          for (const y of [-30, -17])
            line([[-15, y], [-2, y]], '#c4b2a3', 1.5);
          break;
        case 'crown-foundry-yard-shipping':
          blockwork(-37, 8, 74, 12, '#85818a', 5);
          crateBody(18, 4, 0.62);
          crateBody(-12, 7, 0.53);
          // Fixed loading gantry with a parked lifting hook.
          blockwork(-32, -34, 9, 44, '#77777b', 3);
          softRect(-33, -37, 43, 7, '#a9a49c', 2);
          oval(2, -31, 6, 6, '#67686d');
          line([[2, -29], [2, -14], [6, -11], [9, -15]], '#aaa79c', 2);
          break;
        // Historical side-decor IDs now represent useful maintained
        // facilities. Cooling is air-assisted, NOT unexplained water supply.
        case 'crown-foundry-cooling-rack':
          blockwork(-35, 9, 70, 10, '#81818a', 4);
          for (const x of [-28, -9, 9, 28]) {
            line([[x, 10], [x, -25]], '#a8abb0', 4);
            oval(x, -27, 4, 3, '#c0bdb4');
          }
          line([[-33, -23], [33, -23]], '#b1b4b3', 3);
          for (const x of [-20, 0, 20]) {
            softRect(x - 6, -20, 13, 8, '#9a968f', 1.5);
            line([[x - 4, -17], [x + 5, -17]], '#c8bdac', 1);
          }
          for (const x of [-21, 22])
            line([[x - 5, 3], [x + 5, -1]], '#a4a6a4', 1.3);
          break;
        case 'crown-crystal-sorting':
          blockwork(-38, 8, 76, 10, '#686270', 5);
          for (const x of [-27, 26]) softRect(x - 3, -15, 6, 27, '#534751', 1.5);
          softRect(-38, -22, 76, 20, '#93828b', 2);
          for (const [x, shade] of [[-25, '#9280ab'], [-3, '#ad91bf'], [20, '#d3b5dd']]) {
            softRect(x - 7, -19, 16, 11, '#4c434f', 1);
            poly([[x - 5, -11], [x - 4, -17], [x + 2, -19], [x + 6, -13], [x + 3, -10]], shade);
          }
          break;
        case 'crown-foundry-stock-bay':
          blockwork(-38, 9, 76, 10, '#747783', 5);
          crateBody(-17, 0, 0.69);
          crateBody(16, 2, 0.58);
          softRect(5, -22, 24, 5, '#b5afa3', 1);
          line([[6, -19], [28, -19]], '#6f7476', 1.4);
          for (const x of [-30, 30])
            softRect(x - 3, -13, 6, 25, '#9e9c9a', 1.5);
          break;
        // Five working stages occupy the original side-crown-foundry.
        // Guards are occupied with the intrusion. The work floor contains
        // stationary equipment for each step of production.
        case 'crown-foundry-receiving':
        case 'crown-foundry-furnace':
        case 'crown-foundry-forming':
        case 'crown-foundry-finishing':
        case 'crown-foundry-dispatch': {
          const stage = kind.slice('crown-foundry-'.length);
          fillOval(0, 14, 36, 10, '#221f26', 0.24);
          // Utilitarian, swept masonry floors, not damaged ruin floor tiles.
          softPoly([[-38, 5], [0, -10], [38, 5], [0, 21]], '#68666c', 2);
          for (const x of [-22, -7, 8, 23])
            line([[x - 7, 6], [x + 6, 11]], '#8d8685', 0.8);
          if (stage === 'receiving') {
            crateBody(34, 5, 0.53);
            softRect(-28, -7, 19, 13, '#857c71', 2);
            for (const x of [-24, -19, -14])
              line([[x, -5], [x, 4]], '#c6b9a1', 1);
          } else if (stage === 'furnace') {
            blockwork(3, -26, 34, 36, '#8b807a', 5);
            softRect(9, -19, 23, 21, '#39353a', 2);
            softRect(12, -14, 17, 14, '#c47a47', 2);
            for (const x of [15, 22, 27])
              glint(x, -10, '#efc27b', 1.5);
            line([[30, -26], [30, -45]], '#afb1a5', 3);
          } else if (stage === 'forming') {
            blockwork(1, 1, 36, 12, '#7b7a82', 3);
            softRect(6, -7, 27, 9, '#a8a9ab', 2);
            softPoly([[7, -10], [27, -10], [33, -5], [5, -5]], '#c6ab86', 1);
            for (const x of [3, 29])
              blockwork(x, -32, 6, 42, '#747177', 3);
            softRect(1, -34, 36, 8, '#b0aca4', 2);
            softRect(16, -27, 6, 19, '#8b8c89', 1);
            softRect(11, -13, 16, 5, '#c2b9a6', 1);
          } else if (stage === 'finishing') {
            softRect(2, -11, 34, 12, '#a1a4a3', 3);
            softRect(5, -8, 28, 5, '#697b80', 1.5);
            line([[4, 4], [34, 4]], '#b3b5ae', 3);
            for (const x of [9, 18, 27])
              oval(x, 3, 3, 2, '#b6a497');
          } else {
            crateBody(34, 9, 0.56);
            line([[3, 3], [3, -22], [32, -22]], '#aaa79c', 2.5);
            softRect(7, -26, 18, 6, '#bdad92', 1.4);
          }
          // Generic, intentionally unnamed material stock runs from
          // receiving through hot work and inspection toward dispatch.
          // Visual work stages do not simulate crafting or inventory.
          if (stage === 'receiving' || stage === 'dispatch') {
            line([[-39, 14], [41, 14]], '#c3b7a5', 2.2);
            for (const x of [-33, 34]) oval(x, 14, 4, 3, '#6d7378');
            softRect(18, -5, 25, 6, '#aaa398', 1.5);
            for (const x of [23, 31, 39])
              line([[x, -5], [x, -1]], '#c3bcb0', 1);
          } else if (stage === 'furnace' || stage === 'forming') {
            for (const x of [5, 14, 23])
              softRect(x, 6, 7, 4,
                stage === 'furnace' ? '#d8a36a' : '#b6aaa0', 1);
            line([[2, 12], [34, 12]], '#626775', 2.3);
          } else {
            softRect(13, 10, 27, 4, '#b8b5b0', 1);
            for (const x of [18, 27, 36])
              oval(x, 7, 3, 2, '#d2c9b3');
          }
          break;
        }
        case 'crown-water-tower':
          waterTower();
          break;
        case 'crown-bathhouse': {
          fillOval(0, 13, 58, 15, '#272532', 0.25);
          blockwork(-52, -42, 104, 58, '#a19a98', 8);
          softRect(-53, 8, 106, 8, '#777682', 1);
          // One continuous eave rests on the walls. Each slate row reaches both hips.
          softPoly([[-57, -37], [-28, -69], [28, -69], [57, -37]], '#52566b', 1);
          for (let i = 0; i < 5; i++) {
            const y = -68 + i * 6, half = 28 + i * 5.6;
            softPoly([[-half, y], [half, y], [half + 5.6, y + 6], [-half - 5.6, y + 6]],
              i % 2 ? '#6c7286' : '#767c90', 0.5);
            for (let x = i % 2 ? 6 : 0; x < half; x += 12) {
              line([[x, y + 1], [x + 1, y + 5]], '#4e5366', 0.8);
              if (x) line([[-x, y + 1], [-x - 1, y + 5]], '#4e5366', 0.8);
            }
            line([[-half, y + 1], [half, y + 1]], '#979caf', 0.8);
          }
          for (const side of [-1, 1]) {
            softPoly([[side * 28, -68], [side * 57, -38], [side * 35, -38]], '#555a70', 1);
            for (let row = 1; row < 5; row++) {
              const y = -68 + row * 6;
              line([[side * (28 + row * 1.4), y], [side * (28 + row * 5.6), y]], '#383e52', 1);
            }
            line([[side * 28, -68], [side * 35, -38]], '#aea8a3', 1.4);
          }
          softRect(-30, -70, 60, 4, '#8e909c', 1);
          softRect(-56.5, -39, 113, 5, '#695a51', 1);
          line([[-55, -38], [55, -38]], '#d1b382', 1.4);
          softRect(-52, -34, 104, 3, '#c2b5a2', 0.8);
          // Flashed chimney foot closes the joint with the right slope.
          blockwork(27, -69, 12, 22, '#787985', 5);
          softRect(25, -50, 16, 4, '#504f5a', 1);
          softRect(25, -71, 16, 5, '#ada8a6', 1);
          oval(33, -70, 6, 3, '#454852');
          for (const x of [-40, -26, 26, 40]) {
            softRect(x - 5, -29, 10, 26, '#416973', 5);
            line([[x, -27], [x, -5]], '#c0c8ba', 1);
            line([[x - 4, -19], [x + 4, -19]], '#c0c8ba', 1);
            softRect(x - 6, -4, 12, 3, '#c4b7a9', 1);
          }
          // The entrance keeps the existing central lamp and stair alignment.
          blockwork(-19, -34, 38, 52, '#b3a8a0', 8);
          for (const x of [-17, 17]) {
            softRect(x - 2, -32, 4, 47, '#c6bcae', 1);
            softRect(x - 3, 9, 6, 6, '#928a87', 1);
          }
          softRect(-13, -28, 26, 44, '#414454', 6);
          softRect(-10, -24, 20, 8, '#e0b675', 3);
          for (const x of [-6, 6]) {
            softRect(x - 5, -14, 10, 29, '#665048', 1);
            line([[x, -11], [x, 10]], '#93715a', 1);
          }
          softPoly([[-24, -31], [0, -52], [24, -31]], '#49636c', 1);
          line([[-25, -31], [0, -53], [25, -31]], '#363a4c', 4);
          line([[-24, -31], [0, -52], [24, -31]], '#d4ba8a', 1.5);
          for (const x of [-5, 0, 5])
            line([[x, -35], [x - 1, -37], [x + 1, -39], [x, -41]], '#e0d6bb', 1.3);
          softRect(-23, -32, 46, 4, '#bfb0a1', 1);
          for (const y of [15, 20, 25])
            softRect(-21 - (y - 15) / 2, y, 42 + y - 15, 4, '#918c91', 1);
          break;
        }
        case 'crown-water-inlet':
        case 'crown-wastewater-house':
          utilityHouse(kind === 'crown-water-inlet');
          break;
        case 'crown-bath-exchanger':
          blockwork(-23, 2, 46, 12, '#75747e', 4);
          softRect(-15, -25, 30, 30, '#7d7b7e', 4);
          for (const x of [-9, 0, 9]) softRect(x - 2, -20, 4, 21, '#b3a089', 1);
          line([[-14, -17], [-24, -17], [-24, 11]], '#a98b68', 4);
          line([[14, -12], [24, -12], [24, 11]], '#789b9e', 4);
          break;
        case 'crown-water-hatch':
          waterHatch();
          break;
        case 'crown-ministry-frontage':
          // Distinct public administrative offices: civic craftsmanship,
          // not a new official NPC, military gate or magic landmark.
          ctx.save();
          ctx.scale(1.1, 1.1);
          fillOval(0, 16, 54, 16, '#211f2c', 0.25);
          blockwork(-47, -43, 94, 61, '#7b7d87', 9);
          softPoly([[-47, -44], [0, -60], [47, -44], [0, -30]],
            '#a19ca2', 2);
          for (const x of [-35, 35]) {
            blockwork(x - 7, -68, 14, 74, '#9794a1', 4);
            softRect(x - 5, -66, 10, 41, '#52747c', 1.6);
            line([[x, -64], [x, -26]], '#c5c3b7', 1);
            for (const y of [-52, -39])
              line([[x - 5, y], [x + 5, y]], '#c5c3b7', 1);
          }
          // Raise only the central gallery. Keep the entrance, wings and ground line fixed.
          blockwork(-24, -111, 48, 72, '#b2aaa9', 6);
          softPoly([[-28, -111], [0, -130], [28, -111]], '#666976', 2);
          softRect(-26, -112, 52, 5, '#c1b4ab', 1);
          for (const y of [-103, -75]) {
            softRect(-17, y, 34, 17, '#526e79', 2);
            for (const x of [-9, 0, 9])
              line([[x, y + 2], [x, y + 15]], '#c4c6b7', 1.4);
            softRect(-19, y + 17, 38, 3, '#c8bdb0', 1);
          }
          softRect(-25, -81, 50, 4, '#968e89', 1);
          for (const x of [-30, 30]) {
            softRect(x - 7, -31, 14, 18, '#51727c', 2);
            line([[x, -30], [x, -14]], '#c2c7b9', 1);
            line([[x - 7, -23], [x + 7, -23]], '#c2c7b9', 1);
          }
          // Tie the upper gallery to the entrance with a continuous stone lintel.
          softRect(-27, -45, 54, 7, '#c1b4ab', 1);
          for (const x of [-18, 18]) {
            softRect(x - 3, -38, 6, 55, '#aca7a4', 1);
            softRect(x - 4, 11, 8, 6, '#c3bab1', 1);
          }
          softRect(-14, -30, 28, 47, '#373d4b', 2);
          line([[0, -28], [0, 16]], '#a1aeaf', 1.4);
          for (const x of [-3, 3]) line([[x, -7], [x, -2]], '#d0ae70', 1.6);
          softRect(-8, -38, 16, 6, '#c1ad82', 1);
          line([[-5, -35], [5, -35]], '#665b4a', 1);
          softRect(-21, 16, 42, 4, '#9a979e', 1);
          ctx.restore();
          break;
        case 'crown-civic-tilecourt':
          softPoly(
            [[-49, 2], [0, -17], [49, 2], [0, 20]],
            '#98929d',
            1.6,
          );
          softPoly(
            [[-39, 2], [0, -12], [39, 2], [0, 15]],
            '#6f737f',
            1,
          );
          for (const k of [-24, -12, 0, 12, 24]) {
            line([[k - 9, 2], [k, -9], [k + 9, 2]], '#bbb4ad', 0.9);
            line([[k - 9, 2], [k, 11], [k + 9, 2]], '#a9afb5', 0.9);
          }
          softPoly(
            [[-8, 2], [0, -4], [8, 2], [0, 8]],
            '#b6c1ba',
            0.7,
          );
          break;
        case 'crown-sheltered-planter':
          fillOval(0, 13, 35, 11, '#1e202b', 0.22);
          softPoly(
            [[-34, 2], [0, -13], [34, 2], [0, 18]],
            '#aaa6a6',
            2,
          );
          softPoly(
            [[-34, 2], [0, 18], [0, 24], [-34, 8]],
            '#625f6a',
            1.3,
          );
          softPoly(
            [[0, 18], [34, 2], [34, 8], [0, 24]],
            '#77727a',
            1.3,
          );
          softPoly(
            [[-25, 1], [0, -9], [25, 1], [0, 12]],
            '#514f50',
            1,
          );
          // Low protected planting, not an implausible volcanic forest.
          for (const [x, y, w] of [
            [-15, 0, 5], [-4, -3, 7], [9, 1, 6], [19, 1, 4],
          ]) {
            foliage(x, y, w, w + 2, '#66856d');
            line([[x - 2, y + 2], [x + 2, y - 3]], '#b5b7a1', 0.8);
          }
          for (const x of [-18, 0, 18])
            line([[x - 4, 12], [x + 4, 12]], '#c0b5af', 1);
          break;
        case 'crown-ceramic-bench':
          fillOval(0, 13, 30, 9, '#1f1d2a', 0.18);
          for (const x of [-22, 17]) {
            blockwork(x, -4, 6, 20, '#898a95', 2);
            softRect(x - 2, 9, 11, 5, '#aca9ae', 1);
          }
          blockwork(-28, -8, 56, 12, '#9a9ba3', 3);
          softRect(-25, -11, 50, 6, '#c2bbb7', 1.4);
          for (const x of [-19, -7, 5, 17])
            softRect(x - 3, -10, 6, 3, x === 5 ? '#8caea9' : '#b9a9a2', 0.5);
          line([[-26, -4], [26, -4]], '#656372', 1.3);
          break;
        case 'stone-seat':
          blockwork(-23, -27, 46, 28, '#969e8c', 9);
          softRect(-24, -1, 48, 9, '#b3baa1', 2);
          for (const x of [-22, 14]) softRect(x, 3, 9, 14, '#899680', 1.8);
          for (const x of [-24, 17]) softRect(x, -11, 8, 21, '#a5ae96', 2);
          line(
            [
              [-15, -19],
              [15, -19],
            ],
            '#c6cbb0',
            1,
          );
          line(
            [
              [-10, -11],
              [8, -13],
            ],
            '#7b8e77',
            0.8,
          );
          break;
        case 'dark-throne':
          blockwork(-24, -38, 48, 49, '#595467', 10);
          softRect(-17, -34, 34, 24, '#745a78', 4);
          softRect(-17, -8, 34, 13, '#8c6d89', 4);
          for (const x of [-23, 23]) {
            softRect(x - 5, -17, 10, 27, '#8f8794', 2);
            line(
              [
                [x - 2, -15],
                [x - 2, 6],
              ],
              '#c4ad79',
              1,
            );
          }
          poly(
            [
              [-25, -38],
              [-29, -51],
              [-9, -46],
              [0, -59],
              [9, -46],
              [29, -51],
              [25, -38],
            ],
            gold,
          );
          poly(
            [
              [0, -32],
              [6, -24],
              [0, -17],
              [-6, -24],
            ],
            '#b28db9',
          );
          break;
        case 'war-table':
        case 'flight-planning-table':
          ledgerDesk(true);
          if (kind === 'flight-planning-table') {
            for (const x of [-11, 9])
              softPoly(
                [
                  [x, -21],
                  [x + 6, -15],
                  [x - 5, -16],
                ],
                '#aa91b3',
                0.7,
              );
          }
          break;
        case 'crown-levy-yard':
          craftAt(-15, 0, 0.8, () => cartBody(true));
          craftAt(31, -8, 0.6, () => ledgerDesk());
          craftAt(32, -4, 0.55, () => flag(true));
          break;
        case 'crown-command-post':
          blockwork(-32, 0, 64, 13, '#656471', 7);
          craftAt(-7, -6, 0.85, () => ledgerDesk(true));
          craftAt(31, -4, 0.7, () => flag(true));
          crateBody(-30, 0, 0.45);
          break;
        case 'ashbeast-roost-scene':
          // Multiple scooped beds share a sheltered, warm basalt shelf.
          fillOval(0, 15, 62, 21, '#27242e', 0.4);
          rockPiece(-42, 3, 18, 31, true);
          rockPiece(35, 0, 20, 28, true);
          rockPiece(0, -12, 34, 20, true);
          nest(-28, 9, 0.72);
          nest(24, 8, 0.76);
          nest(-1, 20, 0.88);
          line([[-20, -6], [-6, -4], [4, -8], [16, -5]], '#925844', 2);
          for (const x of [-14, 12]) fillOval(x, -5, 2.5, 1.5, '#d3905a', 0.75);
          break;
        case 'roost':
          rockPiece(-24, 5, 15, 28, true);
          rockPiece(24, 8, 18, 22, true);
          nest(0, 8, 1.1);
          for (const x of [-12, 6, 15])
            line(
              [
                [x - 1, 4],
                [x + 4, 7],
              ],
              '#4d4450',
              1.6,
            );
          break;
        case 'cindermaw-hoard-scene':
          rockPiece(-29, 8, 14, 28, true);
          rockPiece(29, 8, 12, 22, true);
          craftAt(-5, 0, 0.8, () => craftedDecoration('treasure-hoard'));
          crateBody(20, -5, 0.6);
          break;
        case 'cindermaw-ash-den':
          shaped('#756471', () => {
            ctx.moveTo(-37, 13);
            ctx.bezierCurveTo(-41, -14, -17, -34, 0, -29);
            ctx.bezierCurveTo(24, -35, 40, -10, 38, 13);
          });
          shaped('#312f35', () => {
            ctx.moveTo(-26, 12);
            ctx.bezierCurveTo(-29, -9, -14, -20, 1, -18);
            ctx.bezierCurveTo(19, -21, 28, -6, 27, 12);
          });
          rockPiece(-26, 6, 12, 16, true);
          rockPiece(29, 8, 10, 14, true);
          // A single broad bed and claw-scored jamb distinguish the private den.
          nest(0, 11, 1.22);
          for (const x of [-23, -19, -15]) {
            line([[x, -5], [x + 4, -13]], '#a38b88', 1.2);
          }
          break;
        case 'dreadmaw-vault-post':
          blockwork(-36, -20, 11, 34, '#5a5667');
          blockwork(25, -20, 11, 34, '#5a5667');
          craftAt(0, 3, 0.6, () => craftedDecoration('dark-brazier'));
          craftAt(28, -9, 0.6, () => flag(true));
          table(28);
          break;
        case 'crown-logistics-bay':
          blockwork(-43, 9, 86, 12, '#6d6975', 6);
          for (const x of [-37, 37]) blockwork(x - 4, -31, 8, 43, '#8b8490', 6);
          softPoly([[-44, -31], [0, -53], [44, -31], [0, -17]], '#555365', 2);
          line([[-40, -30], [0, -49], [40, -30]], '#aaa0a4', 1.8);
          crateBody(-24, 1, 0.64);
          crateBody(21, 4, 0.72);
          crateBody(17, -10, 0.48);
          boards(-18, 14, 36, 10, '#7d6871', true);
          for (const x of [-9, 9]) line([[x, 14], [x, 22]], '#ae948a', 1);
          break;
        case 'crown-fortress-checkpoint':
          for (const x of [-28, 28]) {
            blockwork(x - 7, -34, 14, 49, '#625f6c', 6);
            softRect(x - 9, -36, 18, 7, '#928a96', 1);
            softRect(x - 5, -7, 10, 5, '#a5ac9e', 1);
          }
          timber([-26, -10], [26, -10], 6);
          line([[-24, -13], [23, -7]], '#c3af7c', 2);
          for (const x of [-13, 0, 13]) softRect(x - 2, -14, 4, 8, '#615560', 1);
          craftAt(25, -5, 0.65, () => flag(true));
          break;
        case 'citadel-muster':
          boards(-33, 5, 66, 9, '#6f6570', true);
          timber([-29, -18], [29, -18], 4);
          for (const x of [-22, 0, 22]) {
            timber([x, 7], [x, -20], 3);
            shield(x, -10, '#756275');
            line(
              [
                [x - 3, 11],
                [x + 4, 11],
              ],
              '#b8b29c',
              1.3,
            );
          }
          craftAt(-24, -14, 0.6, () => flag(true));
          if (e.crownExteriorMuster) {
            blockwork(-43, 18, 86, 9, '#78717b', 5);
            for (const x of [-25, 0, 25]) {
              line([[x - 6, 16], [x + 6, 16]], '#ccb98d', 1.5);
            }
            for (const x of [35, 43]) {
              timber([x, 7], [x - 4, -28], 2.5);
              poly([[x - 7, -25], [x - 5, -36], [x, -27]], '#c5c8c5');
            }
          }
          break;
        case 'citadel-command':
          ledgerDesk(true);
          for (const x of [-33, 33]) {
            stool(x, 4);
            blockwork(x - 8, -17, 16, 16, '#6d6976', 8);
          }
          restingObject(33, 2, 9, () => crateBody(0, -5.85, 0.45));
          break;
        case 'citadel-ritual-array':
          for (const [x, y] of [
            [-24, 6],
            [0, -9],
            [24, 6],
          ]) {
            blockwork(x - 9, y - 3, 18, 9, '#686675', 5);
            oval(x, y - 4, 10, 4, '#96919c');
            poly(
              [
                [x, y - 12],
                [x + 4, y - 7],
                [x, y - 2],
                [x - 4, y - 7],
              ],
              '#6f597d',
            );
            line(
              [
                [x, y - 10],
                [x + 2, y - 7],
                [x, y - 4],
              ],
              '#b3a0ba',
              0.9,
            );
          }
          line(
            [
              [-19, 2],
              [0, -11],
              [19, 2],
            ],
            '#ab94b0',
            0.7,
          );
          break;
        case 'citadel-barracks-bay':
          craftAt(-20, -4, 0.6, () => bed());
          craftAt(20, 6, 0.6, () => bed());
          craftAt(27, -11, 0.45, () => craftedDecoration('armor'));
          break;
        case 'citadel-forge-bay':
          craftAt(-20, 1, 0.7, () => hearth(true, true));
          craftAt(24, 5, 0.6, () => table(44));
          softPoly(
            [
              [10, -14],
              [30, -14],
              [26, -8],
              [13, -7],
            ],
            '#919b94',
            1,
          );
          timber([20, -9], [20, 2], 4);
          bottle(29, -6, '#8ca298', 0.5);
          break;
        case 'citadel-vanity-quarters':
          table(70);
          softRect(-30, -43, 35, 29, '#a49388', 5);
          softRect(-26, -39, 27, 21, '#9eafb0', 3);
          line(
            [
              [-22, -36],
              [-11, -22],
            ],
            '#d8e2c9',
            2,
          );
          for (const [x, c, sc] of [
            [-27, '#c6b78e', 0.65],
            [-11, '#af818d', 0.75],
            [5, '#83a79f', 0.6],
          ])
            bottle(x, -11, c, sc);
          softRect(14, -11, 18, 5, '#dfd0b2', 2);
          line(
            [
              [17, -9],
              [29, -9],
            ],
            '#a1ab8a',
            0.7,
          );
          oval(22, -20, 8, 3, '#b79b6c');
          for (const x of [17, 20, 23, 26])
            line(
              [
                [x, -18],
                [x, -13],
              ],
              '#7f795d',
              0.8,
            );
          softPoly(
            [
              [30, -12],
              [37, -11],
              [39, 17],
              [31, 16],
            ],
            '#85677f',
            2,
          );
          line(
            [
              [33, -8],
              [35, 13],
            ],
            '#ba91a5',
            0.8,
          );
          break;
        case 'citadel-boss-approach':
          for (const side of [-1, 1]) {
            craftAt(side * 32, -5, 0.68, () => flag(true));
            craftAt(side * 23, 7, 0.55, () => craftedDecoration('dark-brazier'));
            shield(side * 36, 3, '#776174');
          }
          blockwork(-15, 8, 30, 7, '#686473', 7);
          break;
        case 'animal-pen':
          for (const x of [-29, 29]) timber([x, 14], [x, -13], 3);
          timber([-29, -8], [29, -8], 3);
          timber([-29, 4], [29, 4], 3);
          for (const [index, x] of (region === 0 ? [-15, 15] : [-9, 7]).entries())
            ambientAt(x, 5, 0.48, index, () => {
              if (region === 0) return valeSheep(index === 1);
              for (const dx of [-7, 7]) {
                line(
                  [
                    [dx, 0],
                    [dx, 9],
                  ],
                  '#5c6753',
                  3,
                );
                softRect(dx - 2, 8, 4, 3, '#3b493e', 1);
              }
              oval(0, -3, 14, 9, '#c1bea0');
              oval(11, -6, 7, 6, '#a79b7a');
              oval(14, -4, 4, 3, '#c9b694');
              oval(13, -9, 1, 1, '#38443b');
              softPoly(
                [
                  [7, -10],
                  [6, -15],
                  [11, -11],
                ],
                '#8b8f6e',
                1,
              );
            });
          break;
        case 'tax-post':
        case 'inspection-marker':
          timber([0, 15], [0, -35], 5);
          boards(-21, -35, 42, 27, '#796248');
          paper(-16, -32, 31);
          for (const [x, y] of [
            [-14, -30],
            [13, -30],
          ])
            oval(x, y, 1, 1, '#63533e');
          oval(9, -16, 3, 3, kind === 'inspection-marker' ? '#a45d58' : '#9c7762');
          break;
        case 'lean-to':
          for (const x of [-27, 27]) timber([x, 15], [x, -20], 4);
          timber([-27, -20], [27, -20], 4);
          shaped('#b09c74', () => {
            ctx.moveTo(-35, -19);
            ctx.quadraticCurveTo(-25, -27, -17, -39);
            ctx.lineTo(24, -36);
            ctx.quadraticCurveTo(28, -25, 35, -18);
            ctx.quadraticCurveTo(6, -12, -35, -19);
          });
          line(
            [
              [-26, -20],
              [-15, -35],
              [23, -33],
              [29, -19],
            ],
            '#d1bd92',
            1,
          );
          craftAt(0, 8, 0.7, () => craftedDecoration('sleep-roll'));
          break;
        case 'cookfire':
          craftAt(0, 7, 0.65, () => naturalLog(0, 0, 43, 8, true, false, false));
          craftAt(0, 11, 0.6, () => {
            ctx.rotate(-0.2);
            naturalLog(0, 0, 43, 8, true, false, false);
          });
          coals(0, 8, 0.8);
          flame(0, 4, 0.8);
          break;
        case 'sleep-roll':
          softRect(-27, -5, 54, 16, '#89957b', 6);
          oval(-22, 2, 7, 8, '#b2b397');
          oval(-22, 2, 3.5, 4, '#818e74');
          line(
            [
              [-20, -3],
              [20, -3],
            ],
            '#c2c4a1',
            1,
          );
          softRect(11, -5, 5, 17, '#6b624a', 1);
          line(
            [
              [-12, 4],
              [5, 5],
            ],
            '#657760',
            1.2,
          );
          break;
        // N1a civilian and institutional props retain their own readable
        // silhouettes; these don't change world collision or combat.
        case 'purchased-preserves':
          boards(-30, 0, 60, 12, '#8f7354', true);
          for (const [x, color] of [
            [-21, '#ae9568'],
            [-3, '#8eaa7b'],
            [15, '#b88767'],
          ]) {
            softRect(x, -22, 14, 20, color, 4);
            softRect(x - 1, -24, 16, 5, '#d7d1ad', 2);
            line(
              [
                [x + 2, -14],
                [x + 12, -14],
              ],
              '#f2e8cf',
              1.2,
            );
          }
          paper(26, 3, 16); // The grocer's paid receipt, not a stolen cache.
          break;
        case 'active-signal-beacon':
          blockwork(-30, 0, 60, 18, '#89918b', 6);
          timber([-24, -1], [-24, -70], 5);
          timber([24, -1], [24, -70], 5);
          boards(-30, -56, 60, 9, '#b9a68b', true);
          for (const x of [-13, 0, 13]) flame(x, -60, 0.85);
          // Signal faces remain bright even in daylight.
          line(
            [
              [-28, -46],
              [28, -46],
            ],
            '#e6c98a',
            2,
          );
          break;
        case 'crown-maintained-tools':
          rack(true);
          softRect(-24, -12, 48, 6, '#a7b4b2', 2);
          for (const x of [-17, 2, 18])
            line(
              [
                [x, -29],
                [x + 3, -9],
              ],
              '#dde1d2',
              2,
            );
          softRect(20, 4, 13, 8, '#cbb89d', 2);
          break;
        case 'scornfang-memoranda':
          boards(-31, 0, 62, 10, '#8c7056', true);
          for (const [x, y] of [
            [-22, -17],
            [-2, -25],
            [14, -13],
          ]) {
            softRect(x, y, 26, 19, '#ddd1b1', 2);
            line(
              [
                [x + 3, y + 6],
                [x + 19, y + 6],
              ],
              '#747b6b',
              1.1,
            );
            line(
              [
                [x + 3, y + 11],
                [x + 15, y + 11],
              ],
              '#747b6b',
              0.8,
            );
          }
          oval(12, 3, 6, 4, '#9d635a');
          break;
        case 'protected-ritual-furnishings':
          blockwork(-28, -2, 56, 21, '#919688', 6);
          softRect(-30, -17, 60, 10, '#aaad98', 4);
          softPoly(
            [
              [-20, -19],
              [-7, -35],
              [8, -25],
              [21, -19],
            ],
            '#b9a58c',
            1,
          );
          for (const x of [-24, 24]) {
            restingObject(x, -18, 4, () => rimBowl(0, -10, 5, '#c7bba3', '#7e7364'));
          }
          break;
        case 'stolen-goods':
          crateBody(-12, 2, 0.8);
          sack(16, 4, 0.9, '#b6a487');
          restingObject(-10, -13.6, 7, () => rimBowl(0, -10, 8, '#a8a88e', '#686d59'));
          softRect(14, -7, 8, 6, '#5c6b65', 1);
          break;
        case 'training-dummy':
          timber([0, 14], [0, -35], 5);
          timber([-21, -20], [21, -20], 5);
          softRect(-11, -27, 22, 23, '#b5a074', 5);
          oval(0, -37, 9, 9, '#baaa7a');
          for (const y of [-23, -16, -8])
            line(
              [
                [-10, y],
                [10, y],
              ],
              '#796c4e',
              1.7,
            );
          line(
            [
              [-4, -40],
              [3, -38],
            ],
            '#746344',
            1,
          );
          for (const x of [-7, 3])
            line(
              [
                [x, -20],
                [x + 5, -15],
              ],
              '#89774f',
              1.2,
            );
          break;
        case 'grave-marker':
          softPoly(
            [
              [-17, 14],
              [-17, -25],
              [-11, -35],
              [9, -35],
              [17, -26],
              [17, 14],
            ],
            '#939e89',
            1.3,
          );
          poly(
            [
              [17, -26],
              [21, -28],
              [21, 11],
              [17, 14],
            ],
            '#6c7e6c',
          );
          softRect(-12, -25, 24, 33, '#a5af96', 1);
          line(
            [
              [-6, -13],
              [6, -13],
            ],
            '#64785e',
            1.4,
          );
          line(
            [
              [0, -21],
              [0, -5],
            ],
            '#64785e',
            1.4,
          );
          line(
            [
              [-14, -25],
              [-11, -28],
            ],
            '#c9cbb0',
            1,
          );
          foliage(-7, 13, 11, 5, '#71895c');
          break;
        case 'pup-nest':
          nest(0, 6, 1.1);
          for (const [index, [x, y]] of [
            [-8, 3],
            [8, 4],
          ].entries())
            ambientAt(x, y, 0.6, index, () => {
              oval(0, 0, 11, 7, '#a38c69');
              oval(7, -3, 7, 6, '#b7a07a');
              oval(10, 0, 4, 3, '#d1bc94');
              softPoly(
                [
                  [4, -5],
                  [2, -11],
                  [9, -7],
                ],
                '#7c8067',
                2,
              );
              line(
                [
                  [7, -4],
                  [10, -3],
                ],
                '#405043',
                1,
              );
              oval(3, 6, 4, 2.5, '#bba67f');
            });
          break;
        case 'rope-coil': {
          // A single length of mooring rope laid flat with a loose end.
          const tail = [[-5, 7], [9, 9], [16, 7], [21, 9]];
          line(tail, ink, 4);
          line(tail, '#b89763', 2.2);
          for (const radius of [15, 11, 7]) {
            ctx.beginPath();
            ctx.ellipse(-3, 0, radius, radius * 0.52, 0, 0, Math.PI * 2);
            ctx.strokeStyle = '#51422f';
            ctx.lineWidth = 4.5;
            ctx.stroke();
            ctx.strokeStyle = '#c1a06d';
            ctx.lineWidth = 2.8;
            ctx.stroke();
          }
          break;
        }
        case 'fishing-net':
          for (const x of [-28, 28]) timber([x, 13], [x, -28], 3);
          for (let j = 0; j < 5; j++) {
            ctx.strokeStyle = '#b1ab7e';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(-27, -23 + j * 7);
            ctx.quadraticCurveTo(0, -12 + j * 7, 27, -23 + j * 7);
            ctx.stroke();
          }
          for (let x = -24; x < 26; x += 8) {
            line(
              [
                [x, -22],
                [x - 3, -5],
                [x + 1, 13],
              ],
              '#9c9f75',
              0.8,
            );
            oval(x + 1, 13, 1.8, 2.3, '#817f63');
          }
          line(
            [
              [-28, -25],
              [0, -20],
              [28, -25],
            ],
            '#bdae80',
            1.7,
          );
          break;
        case 'wallow':
          pool(false);
          for (const [x, y] of [
            [-15, 6],
            [4, 1],
            [17, 6],
          ]) {
            oval(x, y, 3, 2, '#786b52');
            line(
              [
                [x - 2, y - 2],
                [x - 1, y + 1],
              ],
              '#b09d79',
              0.8,
            );
          }
          break;
        case 'ore-cart':
          cartBody();
          for (const [x, y] of [
            [-18, -17],
            [0, -16],
            [18, -16],
          ]) {
            rockPiece(x, y, 10, 11);
            if (region === 2) {
              line(
                [
                  [x - 5, y - 6],
                  [x, y - 2],
                  [x + 4, y + 2],
                ],
                x < 0 ? '#bdc8bc' : '#6e9c83',
                1.8,
              );
              line(
                [
                  [x, y - 5],
                  [x + 4, y - 3],
                ],
                x < 0 ? '#dde1d0' : '#c08a63',
                1.1,
              );
            }
          }
          timber([-31, -13], [28, -13], 4, '#6f7d75');
          break;
        case 'ore-crane':
          timber([-24, 14], [-24, -41], 7);
          timber([-29, -41], [23, -41], 6);
          timber([-24, -14], [2, -40], 5);
          oval(18, -40, 5, 5, '#8d9a8d');
          oval(18, -40, 2, 2, '#46584e');
          line(
            [
              [18, -39],
              [18, -13],
            ],
            '#c6b58c',
            1.7,
          );
          rimBowl(18, -5, 11, '#7c8d80', '#737d6a');
          line(
            [
              [7, -5],
              [18, -16],
              [29, -5],
            ],
            '#adb39a',
            1.4,
          );
          softRect(-30, -13, 12, 13, '#72604a', 2);
          for (const y of [-10, -6, -2])
            line(
              [
                [-29, y],
                [-20, y + 1],
              ],
              '#c1a375',
              1.2,
            );
          break;
        case 'stone-marker':
          rockPiece(0, 9, 17, 9);
          rockPiece(-3, 0, 13, 10);
          rockPiece(1, -10, 9, 10);
          line(
            [
              [-6, -9],
              [4, -9],
            ],
            '#b7b8a0',
            0.8,
          );
          break;
        case 'field-kitchen':
          timber([-24, 14], [-15, -35], 4);
          timber([24, 14], [15, -35], 4);
          timber([-18, -35], [18, -35], 4);
          line(
            [
              [0, -35],
              [0, -19],
            ],
            '#7a8479',
            2,
          );
          rimBowl(0, -7, 18, '#606d65', '#a2986e');
          line(
            [
              [-17, -10],
              [-21, -15],
              [-21, -6],
            ],
            '#919e8f',
            1.5,
          );
          line(
            [
              [17, -10],
              [21, -15],
              [21, -6],
            ],
            '#919e8f',
            1.5,
          );
          flame(0, 10, 0.5);
          craftAt(29, 6, 0.5, () => table(30));
          break;
        case 'supply-stack':
          crateBody(-16, 5, 0.85);
          crateBody(15, 7, 0.7);
          fillOval(-8, -11.6, 12, 1.6, '#514732', 0.28);
          crateBody(-8, -20, 0.65);
          sack(29, 9, 0.65);
          line(
            [
              [-26, 6],
              [-8, -31],
              [27, 5],
            ],
            '#c4ae7d',
            1.4,
          );
          break;
        case 'command-tent':
          if(region===3)ctx.scale(1.2,1.2);
          tent(true);
          craftAt(20, -29, 0.45, () => flag(true));
          break;
        case 'forge':
          hearth(true);
          craftAt(27, 7, 0.55, () => rack(true));
          break;
        case 'hatchery':
        case 'egg-cradle':
          nest(0, 6, 1.2);
          for (const [x, y, r] of [
            [-12, 0, 8],
            [3, -4, 10],
            [17, 3, 7],
          ]) {
            oval(x, y, r, r * 1.3, '#d4c9a2');
            fillOval(x - 2, y - 3, r * 0.35, r * 0.6, '#f0dec1', 0.5);
            for (const dx of [-2, 2]) fillOval(x + dx, y + dx, 1, 1.5, '#9d9d7e', 0.5);
          }
          if (kind === 'egg-cradle') for (const x of [-23, 23]) timber([x, 6], [x * 0.8, -8], 3);
          break;
        case 'scroll-stack':
          for (const [x, y, w] of [
            [-17, 6, 25],
            [-11, 0, 28],
            [2, -7, 22],
          ]) {
            softRect(x, y - 3, w, 7, '#d4c8a4', 3);
            oval(x, y, 3, 3.5, '#b7b18e');
            oval(x, y, 1.3, 1.8, '#777f68');
            line(
              [
                [x + w * 0.65, y - 3],
                [x + w * 0.65, y + 3],
              ],
              '#8b7655',
              1,
            );
          }
          paper(4, 7, 22);
          break;
        case 'ossuary':
          blockwork(-28, -8, 56, 23, '#82867a', 8);
          softRect(-23, -8, 46, 16, '#4c5b51', 1);
          for (const x of [-15, 0, 15]) {
            skull(x, -5, 5);
            for (const y of [5, 8])
              line(
                [
                  [x - 5, y],
                  [x + 6, y],
                ],
                bone,
                1.5,
              );
          }
          break;
        case 'ritual-table':
          blockwork(-22, -1, 10, 16, '#777e72');
          blockwork(12, -1, 10, 16, '#777e72');
          poly(
            [
              [-31, -11],
              [25, -11],
              [32, -4],
              [-31, -2],
            ],
            '#a1a58f',
          );
          boards(-31, -2, 63, 5, '#787f72', true);
          line(
            [
              [-18, -7],
              [0, -10],
              [18, -6],
              [0, -4],
              [-18, -7],
            ],
            '#52665d',
            1.2,
          );
          for (const x of [-24, 25]) {
            restingObject(x, -6, 3, () => {
              rimBowl(0, -10, 4, '#aaa48a', '#7c6b51');
              flame(0, -13, 0.2);
            });
          }
          poly(
            [
              [0, -10],
              [5, -7],
              [0, -4],
              [-5, -7],
            ],
            '#9d88ac',
          );
          break;
        case 'grave-lamp':
          lantern(0, -25);
          rockPiece(0, 12, 11, 9);
          break;
        case 'roadside-lantern':
          roadsideLamp();
          break;
        case 'caretaker-table':
          table(45);
          softRect(-17, -16, 24, 7, '#646250', 1);
          paper(-14, -17, 20);
          restingObject(15, -8, 5, () => softRect(-5, -4, 10, 4, '#c3c3a4', 1.5));
          line(
            [
              [12, -10],
              [18, -9],
            ],
            '#829179',
            0.8,
          );
          break;
        case 'crown-bunchgrass':
          fillOval(0, 10, 16, 4, '#3d392a', 0.5);
          for (const [x, y, color] of [
            [-13, -3, '#927249'], [-8, -11, '#b49a62'], [-4, -5, '#9a844d'],
            [0, -14, '#c4a878'], [6, -9, '#aa8b57'], [12, -4, '#97744a'],
          ]) {
            line([[0, 10], [x * 0.48, 3], [x, y]], color, 1.4);
            if (y < -7) oval(x, y, 2, 3, '#c5a36d');
          }
          break;
        case 'grass':
          grassTuft(0, 8, false);
          break;
        case 'wet-grass':
          fillOval(0, 8, 17, 3, '#517264', 0.18);
          grassTuft(0, 8, true);
          break;
        case 'bush':
          foliage(-9, 2, 15, 19, '#5d8053');
          foliage(10, 5, 16, 15, '#719258');
          grownStem([-2, 8], [-5, -5], 2);
          break;
        case 'marsh-bush':
          foliage(-9, 2, 15, 15, '#688669');
          foliage(11, 5, 15, 17, '#577d66');
          for (const x of [-16, -4, 13])
            line(
              [
                [x, -4],
                [x + 4, 10],
              ],
              '#799b7b',
              1.2,
            );
          break;
        case 'battlefield-poppies': {
          ctx.save();
          const patchScale = e.poppyScale || 1;
          ctx.scale(patchScale, patchScale);
          // Stable, irregular patches: loose stems, crescents and narrow verges.
          // Coordinates choose variety without animation or per-frame randomness.
          let seed =
            (Math.imul(Math.round(e.x || 7), 73856093) ^
              Math.imul(Math.round(e.y || 11), 19349663)) >>>
            0;
          const random = () => {
              seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
              return seed / 4294967296;
            },
            form = e.poppyForm ?? seed % 4,
            count = [3, 5, 7, 9][form],
            stems = [];
          for (let j = 0; j < count; j++) {
            const t = j / Math.max(1, count - 1),
              x =
                form === 1
                  ? -31 + t * 64 + (random() - 0.5) * 10
                  : form === 2
                    ? Math.cos(t * Math.PI * 1.2 + 0.1) * 27 + (random() - 0.5) * 7
                    : form === 3
                      ? (j % 2 ? 16 : -20) + (random() - 0.5) * 22
                      : (random() - 0.5) * 46,
              base =
                (random() - 0.5) * 10 +
                7 +
                (form === 2 ? Math.sin(t * Math.PI * 1.2 + 0.1) * 5 : 0),
              height = 9 + random() * 17,
              lean = (random() - 0.5) * 7;
            stems.push({ x, base, height, lean, size: 1.7 + random() * 1.25, tone: random() });
          }
          for (const stem of stems.sort((a, b) => a.base - b.base)) {
            const { x, base, height, lean, size, tone } = stem,
              y = base - height;
            oval(x, base + 1, 6 + size * 1.5, 2.2, '#64794b44');
            ctx.strokeStyle = '#607c4b';
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(x, base);
            ctx.quadraticCurveTo(x + lean * 0.3, base - height * 0.55, x + lean, y);
            ctx.stroke();
            line(
              [
                [x, base - 4],
                [x - 3, base - 7],
                [x - 1, base - 6],
              ],
              '#71854f',
              0.8,
            );
            const red = tone < 0.3 ? '#b93038' : tone < 0.7 ? '#cf3d40' : '#df5148';
            oval(x + lean - size * 0.7, y, size, size * 0.75, red);
            oval(x + lean + size * 0.7, y - 0.4, size, size * 0.9, red);
            oval(x + lean, y - size * 0.8, size * 0.9, size * 0.8, '#e45a4b');
            oval(x + lean, y + 0.2, 0.9, 0.85, '#34382d');
          }
          ctx.restore();
          break;
        }
        case 'pioneer-grasses':
          grassTuft(-11, 9, false, true);
          craftAt(12, 3, 0.7, () => grassTuft(0, 9, false));
          break;
        case 'pioneer-brush':
          grownStem([-12, 11], [-16, -7], 2);
          grownStem([10, 12], [17, -11], 2);
          foliage(-16, -5, 8, 7, '#829c6d');
          foliage(14, -8, 9, 8, '#718f65');
          rockPiece(0, 10, 8, 4, true);
          break;
        case 'regrowth-birch':
          tree('birch');
          break;
        case 'regrowth-willow':
          tree('willow');
          break;
        case 'mossy-basalt':
          rockPiece(0, 8, 27, 28, true);
          foliage(-16, 4, 9, 6, '#739269');
          foliage(6, -15, 8, 5, '#6e8d62');
          line(
            [
              [-12, 0],
              [3, -8],
              [10, -5],
            ],
            '#8d9f6e',
            1.2,
          );
          break;
        case 'wildflowers':
          if(region===0){GreenwoodLandscape.drawFlowers(ctx,e.x,e.y);break;}
          for (const [x, y, c] of [
            [-18, -4, '#c9a8a8'],
            [-5, -13, '#e0cd95'],
            [9, -7, '#b0b9ce'],
            [21, 0, '#dfcfb2'],
          ]) {
            line(
              [
                [x - 3, 12],
                [x, y],
              ],
              '#758c62',
              1,
            );
            for (const [dx, dy] of [
              [-2, 0],
              [2, 0],
              [0, -2],
              [0, 2],
            ])
              fillOval(x + dx, y + dy, 1.8, 1.6, c);
            fillOval(x, y, 1, 1, '#ab9e66');
          }
          break;
        case 'fruit-tree':
          tree('fruit');
          break;
        case 'sapling':
          tree();
          break;
        case 'mangrove':
          tree('mangrove');
          break;
        case 'pine-sapling':
          tree('pine');
          break;
        case 'stump':
        case 'charred-stump':
          shaped(kind === 'stump' ? '#846348' : '#514b43', () => {
            ctx.moveTo(-17, 12);
            ctx.lineTo(-12, -15);
            ctx.lineTo(-5, -19);
            ctx.lineTo(2, -15);
            ctx.lineTo(12, -17);
            ctx.lineTo(16, 12);
            ctx.lineTo(7, 9);
            ctx.lineTo(0, 14);
            ctx.lineTo(-8, 10);
          });
          oval(0, -15, 12, 5, kind === 'stump' ? '#b89c6e' : '#71634f');
          oval(0, -15, 7, 3, kind === 'stump' ? '#ab8d60' : '#48483d');
          for (const x of [-9, -3, 7])
            line(
              [
                [x, -10],
                [x - 2, 9],
              ],
              kind === 'stump' ? '#594d37' : '#2f3830',
              1.2,
            );
          line(
            [
              [2, -18],
              [0, -15],
              [4, -12],
            ],
            '#645841',
            0.8,
          );
          break;
        case 'fallen-log':
        case 'burned-log':
          naturalLog(-3, 5, 54, 11, kind === 'burned-log');
          break;
        case 'woodpile':
          // Varied split billets touch and overlap, with solid pale end grain.
          fillOval(0, 12, 31, 4, '#4a4935', 0.22);
          splitFirewood(-13, 10, 36, -0.06);
          splitFirewood(14, 8, 29, 0.1);
          splitFirewood(-8, 2, 40, -0.04);
          splitFirewood(10, -1, 28, 0.06);
          splitFirewood(-2, -8, 33, -0.08);
          break;
        case 'reeds':
        case 'cattails':
          grassTuft(0, 11, true);
          for (const [x, y] of [
            [-14, -15],
            [0, -24],
            [13, -18],
          ]) {
            line(
              [
                [x - 2, 11],
                [x, y],
              ],
              '#7b9670',
              1.5,
            );
            if (kind === 'cattails') softRect(x - 2, y - 9, 4, 11, '#806c4c', 1.7);
          }
          break;
        case 'driftwood':
          naturalLog(0, 4, 55, 9, false, true);
          grownStem([10, 1], [21, -12], 3, '#b7a98b');
          break;
        case 'dock-post':
          timber([0, 15], [0, -26], 10, '#78684d');
          oval(0, -26, 5, 3, '#b5a076');
          for (const y of [-16, -12, -8])
            line(
              [
                [-5, y],
                [0, y + 2],
                [5, y],
              ],
              '#c7b48a',
              2,
            );
          fillOval(0, 9, 6, 4, '#476b5c', 0.3);
          break;
        case 'alpine-scrub':
          grownStem([-9, 9], [-16, -6], 2);
          grownStem([3, 10], [19, -7], 2);
          foliage(-14, 2, 11, 9, '#7d8e66');
          foliage(10, 4, 14, 10, '#697f5b');
          break;
        case 'heather':
          for (const [x, y] of [
            [-16, 0],
            [-3, -7],
            [12, -2],
          ]) {
            grownStem([x + 2, 12], [x, y - 7], 1.7);
            for (let z = 0; z < 4; z++) oval(x + (z % 2 ? 2 : -1), y - z * 3, 2, 1.5, '#a78eaa');
          }
          break;
        case 'rock-cluster':
        case 'black-rock':
          for (const [x, y, w, h] of [
            [-18, 8, 15, 14],
            [5, 9, 19, 26],
            [23, 11, 12, 12],
          ])
            rockPiece(x, y, w, h, kind === 'black-rock');
          break;
        case 'dead-tree':
        case 'dead-shrub':
        case 'dry-scrub':
          craftAt(0, 0, kind === 'dead-tree' ? 1 : kind === 'dead-shrub' ? 0.65 : 0.55, () =>
            naturalTrunk(true),
          );
          break;
        case 'ash-patch': {
          for(let j=0;j<31;j++){
            const x=Math.sin(j*2.4)*Math.sqrt(j)*5.1,y=Math.cos(j*2.4)*Math.sqrt(j)*1.8;
            fillOval(x,y,6-j*.12,2.5-j*.045,j%3?'#31292b':'#9a8171',.31);
          }
          for(let j=-2;j<=2;j++){
            const x=j*8,y=Math.sin(j*3.6)*4;
            line([[x-4,y+2],[x+1,y],[x+6,y-1]],'#352d30',3.5);
            line([[x-3,y+1],[x+1,y]],j%2?'#cc7541':'#907c72',1.2);
          }
          break;
        }
        case 'scorched-floor':
          softPoly(
            [
              [-34, 3],
              [-21, -7],
              [-10, -5],
              [4, -11],
              [32, -4],
              [26, 9],
              [4, 12],
              [-14, 8],
            ],
            kind === 'ash-patch' ? '#969286' : '#655b58',
            4,
          );
          for (const [x, y] of [
            [-19, 0],
            [0, 5],
            [15, -1],
          ])
            line(
              [
                [x - 5, y],
                [x + 4, y - 2],
                [x + 8, y],
              ],
              kind === 'ash-patch' ? '#c0b6a0' : '#9f8170',
              1.1,
            );
          if (kind === 'ash-patch') rockPiece(-10, 3, 5, 4, true);
          break;
        case 'ember-pit':
          for (const [x, y] of [
            [-22, 4],
            [-13, 11],
            [5, 13],
            [22, 7],
          ])
            rockPiece(x, y, 7, 6);
          coals(0, 6);
          flame(2, 3, 0.6);
          break;
        case 'geothermal-heat-intake':
          blockwork(-33, 5, 66, 13, '#74786d', 8);
          softRect(-29, 2, 59, 5, '#4e5c56', 1);
          // Well casing and bolted cap rise out of the plinth.
          softRect(-23, -28, 11, 32, '#687f7e', 2);
          oval(-17.5, -28, 7, 3, '#a3b1a2');
          for (const y of [-24, -5]) softRect(-25, y, 15, 4, '#abb59e', 0.6);
          // Hot flow enters the exchanger; the return bends back into a second riser.
          line(
            [
              [-17, -19],
              [-6, -19],
              [-6, -10],
              [7, -10],
            ],
            '#3e5452',
            7,
          );
          line(
            [
              [-17, -19],
              [-6, -19],
              [-6, -10],
              [7, -10],
            ],
            '#b18b60',
            4.3,
          );
          line(
            [
              [20, -5],
              [30, -5],
              [30, 10],
            ],
            '#3e5452',
            6,
          );
          line(
            [
              [20, -5],
              [30, -5],
              [30, 10],
            ],
            '#8baba3',
            3.8,
          );
          for (const x of [-11, 1]) softRect(x - 1.5, -22, 3, 7, '#c4b18b', 0.5);
          // Handwheel sits on a real valve stem, above the inlet pipe.
          line(
            [
              [-7, -20],
              [-7, -30],
            ],
            '#83938c',
            2,
          );
          oval(-7, -31, 6, 2.7, '#8f5948');
          line(
            [
              [-12, -31],
              [-2, -31],
            ],
            '#c29a75',
            1,
          );
          line(
            [
              [-7, -33],
              [-7, -29],
            ],
            '#c29a75',
            1,
          );
          // Ribbed heat exchanger stands on two feet and has inlet/outlet connections.
          for (const x of [7, 21]) softRect(x, -1, 4, 7, '#3c504c', 0.5);
          softRect(4, -25, 22, 24, '#56716c', 2);
          for (const x of [8, 12, 16, 20])
            line(
              [
                [x, -22],
                [x, -5],
              ],
              '#9bab95',
              1.8,
            );
          softRect(3, -25, 24, 4, '#acb8a1', 0.6);
          softRect(3, -6, 24, 4, '#a4ad98', 0.6);
          // Pressure gauge and a narrow safety vent preserve the earlier machine silhouette.
          line(
            [
              [-18, -30],
              [-18, -37],
            ],
            '#aeb9a3',
            2,
          );
          oval(-18, -41, 5, 5, '#c2c5aa');
          oval(-18, -41, 3.6, 3.6, '#e0d8b6');
          line(
            [
              [-18, -41],
              [-16, -44],
            ],
            '#6a4f3c',
            0.9,
          );
          line(
            [
              [23, -25],
              [23, -35],
              [28, -35],
            ],
            '#9bac9d',
            2.5,
          );
          break;
        case 'thermal-flue':
          blockwork(-28, 1, 56, 12, '#74786f', 7);
          for (const [x, h] of [
            [-17, 28],
            [0, 42],
            [17, 33],
          ]) {
            softRect(x - 5, -h, 10, h + 3, '#78857c', 2);
            oval(x, -h, 6, 3, '#a2ad9a');
            oval(x, -h, 3, 1.5, '#3f4b45');
            line(
              [
                [x - 4, -h + 8],
                [x + 4, -h + 8],
              ],
              '#b7b59a',
              1.5,
            );
          }
          break;
        case 'crown-glass-kiln':
          hearth(true, true);
          timber([18, 11], [31, 11], 4);
          for (const x of [20, 29]) timber([x, 11], [x, 18], 3);
          craftAt(24, 7.3, 0.65, () => bottle(0, 0, '#9ebeb3'));
          break;
        case 'crown-ceramic-kiln':
          shaped('#9e8370', () => {
            ctx.moveTo(-27, 12);
            ctx.bezierCurveTo(-33, -11, -16, -34, 0, -33);
            ctx.bezierCurveTo(20, -35, 33, -9, 27, 12);
          });
          softRect(-15, -11, 30, 23, '#645449', 5);
          softRect(-10, -8, 20, 15, '#d69458', 3);
          line(
            [
              [-24, -3],
              [-16, -20],
              [0, -27],
              [16, -20],
              [24, -3],
            ],
            '#be9e7f',
            1.4,
          );
          for (const x of [24, 33]) rimBowl(x, 9, 6, '#b7a28a', '#796751');
          break;
        case 'heat-distribution-post':
          blockwork(-25, 3, 50, 11, '#72786f');
          line(
            [
              [-28, -13],
              [28, -13],
            ],
            '#657970',
            9,
          );
          line(
            [
              [-28, -15],
              [28, -15],
            ],
            '#a9b09a',
            1.3,
          );
          for (const x of [-18, 0, 18]) {
            softRect(x - 4, -20, 8, 15, '#8d9b8c', 2);
            oval(x, -25, 6, 3, '#a99e7e');
            line(
              [
                [x, -22],
                [x, -16],
              ],
              '#6d745e',
              2,
            );
            line(
              [
                [x - 3, -25],
                [x + 3, -25],
              ],
              '#5b6458',
              1,
            );
          }
          for (const x of [-18, 0, 18])
            line(
              [
                [x, -5],
                [x, 4],
              ],
              '#7b9180',
              4,
            );
          break;
        case 'heated-drying-shed':
          for (const x of [-27, 27]) timber([x, 14], [x, -36], 4);
          boards(-30, -39, 60, 6, '#71624c', true);
          line(
            [
              [-25, -27],
              [25, -27],
            ],
            '#beb08a',
            1.6,
          );
          for (const x of [-15, 1, 16])
            softPoly(
              [
                [x - 5, -24],
                [x + 5, -24],
                [x + 7, 1],
                [x + 1, 4],
                [x - 6, 0],
              ],
              '#b5b39a',
              2,
            );
          line(
            [
              [-23, 9],
              [24, 9],
            ],
            '#7d9a8d',
            5,
          );
          for (const x of [-20, 20]) softRect(x - 3, 5, 6, 9, '#b2b6a1', 1);
          break;
        case 'heated-washhouse':
          blockwork(-28, 2, 56, 12, '#858d80');
          rimBowl(0, 1, 25, '#b2b6a0', '#79a99d');
          line(
            [
              [21, -21],
              [21, -7],
              [14, -7],
            ],
            '#8b9c8f',
            4,
          );
          line(
            [
              [14, -7],
              [14, -1],
            ],
            '#bad6c3',
            1.4,
          );
          softRect(-28, -13, 15, 8, '#d4d0b3', 2);
          line(
            [
              [-26, -9],
              [-15, -9],
            ],
            '#96a58c',
            1,
          );
          timber([-29, -5], [-12, -5], 3, '#9ca58c');
          timber([-24, -5], [-24, 7], 2.5, '#929e86');
          break;
        case 'fumarole':
          volcanicVent();
          break;
        case 'obsidian':
          rockPiece(0, 9, 18, 48, true);
          shaped(
            '#a09aa7',
            () => {
              ctx.moveTo(-4, -30);
              ctx.quadraticCurveTo(-12, -16, -5, -4);
              ctx.quadraticCurveTo(-8, -20, -4, -30);
            },
            0.5,
          );
          line(
            [
              [0, -37],
              [7, -23],
              [4, -11],
            ],
            '#b2a5b2',
            0.9,
          );
          break;
        case 'market':
          for (const x of [-28, 28]) timber([x, 15], [x, -34], 4);
          shaped(region === 4 ? '#af9a9a' : '#b3a17a', () => {
            ctx.moveTo(-35, -28);
            ctx.lineTo(-24, -40);
            ctx.lineTo(25, -40);
            ctx.lineTo(35, -28);
            ctx.quadraticCurveTo(24, -20, 13, -26);
            ctx.quadraticCurveTo(0, -19, -12, -26);
            ctx.quadraticCurveTo(-26, -19, -35, -28);
          });
          if (region === 4) {
            blockwork(-30, -6, 60, 24, '#74717f', 6);
            softRect(-34, -9, 68, 5, '#aaa2a2', 1.4);
            for (const x of [-18, 0, 18]) {
              softPoly([[x - 4, 5], [x, 1], [x + 4, 5], [x, 10]], '#5c797b', 1);
              line([[x, -38], [x - 2, -27]], '#d4b9a0', 1.2);
            }
            crateBody(-41, 10, 0.48);
            crateBody(42, 12, 0.4);
          } else table(55);
          for (const [x, c] of [
            [-16, '#9da771'],
            [0, '#ba9865'],
            [16, '#ac7862'],
          ]) {
            restingObject(x, -8, 6, () => rimBowl(0, -10, 7, '#9e8963', c));
            for (const dx of [-3, 3]) oval(x + dx, -20, 2.5, 2.5, c);
          }
          break;
        case 'laundry':
          for (const x of [-30, 30]) timber([x, 14], [x, -31], 3);
          ctx.strokeStyle = '#b6ab83';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-30, -28);
          ctx.quadraticCurveTo(0, -16, 30, -28);
          ctx.stroke();
          for (const [x, h, c] of [
            [-14, 27, '#b6c2ab'],
            [10, 21, '#b2839f'],
          ]) {
            shaped(c, () => {
              ctx.moveTo(x - 7, -23);
              ctx.lineTo(x + 8, -23);
              ctx.quadraticCurveTo(x + 5, -12, x + 9, -23 + h);
              ctx.quadraticCurveTo(x, -20 + h, x - 8, -23 + h);
              ctx.quadraticCurveTo(x - 5, -12, x - 7, -23);
            });
            line(
              [
                [x, -19],
                [x - 2, -26 + h],
              ],
              x > 0 ? '#805d7b' : '#6e8277',
              1,
            );
            for (const dx of [-5, 5]) softRect(x + dx - 1, -25, 2, 6, '#9c8156', 0.4);
          }
          break;
        case 'well':
          drawWell();
          break;
        case 'barrel':
          shaped('#95754c', () => {
            ctx.moveTo(-13, -23);
            ctx.quadraticCurveTo(-22, -5, -15, 13);
            ctx.quadraticCurveTo(0, 20, 15, 13);
            ctx.quadraticCurveTo(22, -5, 13, -23);
          });
          oval(0, -23, 13, 5, '#bc9e6b');
          for (const x of [-8, 0, 8]) {
            ctx.strokeStyle = '#604e34';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(x, -19);
            ctx.quadraticCurveTo(x * 1.3, -2, x, 13);
            ctx.stroke();
          }
          for (const y of [-14, 7]) {
            line(
              [
                [-16, y],
                [0, y + 3],
                [16, y],
              ],
              '#626e65',
              4,
            );
            line(
              [
                [-15, y - 1],
                [0, y + 1],
                [15, y - 1],
              ],
              '#b3b7a0',
              0.9,
            );
          }
          oval(10, -3, 2.5, 2.5, '#67593d');
          line(
            [
              [-10, -24],
              [10, -24],
            ],
            '#715c3d',
            0.8,
          );
          break;
        case 'cart':
          cartBody();
          break;
        case 'ration':
          sack(-17, 6, 0.9);
          softRect(-1, -9, 25, 20, '#c9b996', 5);
          line(
            [
              [2, -7],
              [19, 9],
            ],
            '#88704d',
            1.3,
          );
          softRect(9, -10, 4, 22, '#8d7955', 1);
          oval(16, -7, 6, 3, '#b9945c');
          break;
        case 'hay-rick':
          shaped('#b5a06b', () => {
            ctx.moveTo(-29, 12);
            ctx.bezierCurveTo(-30, -4, -15, -30, 0, -30);
            ctx.bezierCurveTo(17, -28, 28, -6, 29, 12);
            ctx.quadraticCurveTo(0, 19, -29, 12);
          });
          for (let x = -24; x < 26; x += 5)
            line(
              [
                [x * 0.3, -22 + Math.abs(x) * 0.25],
                [x, 11],
                [x + 2, 13],
              ],
              '#d4bd83',
              1,
            );
          line(
            [
              [-25, 4],
              [0, 8],
              [25, 4],
            ],
            '#7e7952',
            1.6,
          );
          break;
        case 'furrow-plot':
        case 'garden':
          if (kind === 'garden' && !e.furnishingZone && !e.greenwoodField) {
            ctx.save();
            const kitchen = region !== 1 && region !== 2 || e.id === 'aesthetic-hamlet-8';
            const scale = kitchen ? .83 : .86;
            ctx.scale(scale, scale);
            valeCrops(kitchen);
            ctx.restore();
            break;
          }
          if (region === 0 && (e.greenwoodField || e.greenwoodKitchen)) {
            valeCrops(!!e.greenwoodKitchen);
            break;
          }
          softPoly(
            [
              [-32, 1],
              [-7, -13],
              [33, -3],
              [8, 14],
            ],
            '#8c7a56',
            3,
          );
          for (const y of [-3, 3, 9])
            line(
              [
                [-23 + y, -3 + y],
                [18 + y, -8 + y],
              ],
              '#665f42',
              2.5,
            );
          for (const [x, y] of [
            [-20, 0],
            [-8, -5],
            [2, 6],
            [13, 1],
            [23, -4],
          ]) {
            foliage(x, y, 5, 6, kind === 'garden' ? '#73925f' : '#87985e');
          }
          break;
        case 'pasture-sheep':
          for (const [index, [x, y, sc]] of [
            [-23, 5, 1],
            [23, -6, 0.78],
          ].entries())
            ambientAt(x, y, sc, index, () => {
              valeSheep(index === 1);
            });
          break;
        case 'poultry-yard':
          for (const [index, [x, y, sc]] of [
            [-19, 4, 1],
            [11, 8, 0.86],
            [19, -10, 0.78],
          ].entries())
            ambientAt(x, y, sc, index, () => {
              for (const dx of [-3, 4])
                line(
                  [
                    [dx, 2],
                    [dx, 10],
                    [dx + 3, 11],
                  ],
                  '#b29b64',
                  1.5,
                );
              oval(0, -4, 11, 8, '#c4b78e');
              oval(-3, -3, 7, 5, '#a29871');
              oval(9, -10, 6, 6, '#d2c298');
              poly(
                [
                  [14, -11],
                  [20, -8],
                  [14, -7],
                ],
                '#c6a05e',
              );
              oval(10, -12, 1.1, 1.1, '#354b3c');
              for (const dx of [-1, 2, 5]) oval(8 + dx, -16, 2.2, 2.8, '#ab6658');
              shaped('#a39166', () => {
                ctx.moveTo(-9, -5);
                ctx.quadraticCurveTo(-20, -14, -14, -16);
                ctx.lineTo(-4, -9);
              });
            });
          break;
        case 'feed-trough':
        case 'feeding-trough':
          for (const x of [-22, 22]) timber([x, 6], [x, 15], 4);
          boards(-29, -6, 58, 16, '#94754f', true);
          poly(
            [
              [-29, -6],
              [-20, -12],
              [32, -12],
              [29, -6],
            ],
            '#ba9b6b',
          );
          softRect(-23, -7, 48, 7, '#514f37', 2);
          for (const [x, y] of [
            [-16, -6],
            [-3, -5],
            [11, -7],
            [20, -5],
          ]) {
            if (kind === 'feed-trough')
              line(
                [
                  [x - 3, y],
                  [x + 4, y + 1],
                ],
                '#c1b177',
                1.5,
              );
            else
              softPoly(
                [
                  [x - 5, y],
                  [x - 2, y - 5],
                  [x + 4, y - 4],
                  [x + 5, y + 1],
                ],
                '#a58768',
                1.5,
              );
          }
          break;
        case 'watchpost':
          // A compact four-foot tower: continuous ladder, load-bearing braces,
          // guarded platform and a small roof, all within the old footprint.
          fillOval(0, 15, 36, 11, '#171b1b', 0.25);
          for (const [x, y] of [
            [-24, 9],
            [18, 15],
            [-13, -3],
            [29, 2],
          ]) {
            softPoly(
              [
                [x - 5, y - 2],
                [x + 4, y - 4],
                [x + 7, y + 1],
                [x - 3, y + 4],
              ],
              '#77786d',
              1,
            );
            timber([x, y - 1], [x, -40 + (y - 9)], 5);
          }
          timber([-23, 7], [18, -29], 3);
          timber([-23, -28], [18, 12], 3);
          timber([19, 11], [29, -43], 3);
          softPoly(
            [
              [-31, -34],
              [11, -43],
              [36, -33],
              [-7, -22],
            ],
            '#5c4c37',
            1.5,
          );
          for (let j = 0; j < 6; j++)
            timber([-27 + j * 7, -33 - j * 1.3], [-5 + j * 7, -25 - j * 1.3], 2);
          for (const [x, y] of [
            [-28, -35],
            [10, -44],
            [32, -35],
            [-6, -24],
          ])
            timber([x, y], [x, y - 12], 3);
          timber([-28, -47], [10, -56], 3);
          timber([10, -56], [32, -47], 3);
          timber([-28, -47], [-6, -36], 3);
          timber([-6, -36], [32, -47], 3);
          // Ladder rails run from the ground to the platform's access corner.
          timber([3, 16], [-2, -24], 2.6);
          timber([14, 13], [9, -27], 2.6);
          for (let j = 0; j < 8; j++)
            timber([3 - j * 0.65, 13 - j * 4.5], [14 - j * 0.65, 10 - j * 4.5], 1.8);
          for (const [x, y] of [
            [-28, -47],
            [10, -56],
            [32, -47],
            [-6, -36],
          ])
            timber([x, y], [x, y - 15], 2.8);
          softPoly(
            [
              [-34, -61],
              [5, -76],
              [38, -60],
              [0, -48],
            ],
            '#695b49',
            1.3,
          );
          softPoly(
            [
              [-34, -61],
              [0, -48],
              [0, -44],
              [-34, -57],
            ],
            '#8d7957',
            1,
          );
          softPoly(
            [
              [0, -48],
              [38, -60],
              [38, -56],
              [0, -44],
            ],
            '#4e4538',
            1,
          );
          timber([5, -76], [0, -48], 1.3);
          break;
        case 'crown-orrery':
          fillOval(0, 14, 74, 24, '#171522', 0.24);
          softPoly(
            [
              [-66, 0],
              [0, -22],
              [66, 0],
              [0, 24],
            ],
            '#92869b',
            2,
          );
          softPoly(
            [
              [-66, 0],
              [0, 24],
              [0, 32],
              [-66, 8],
            ],
            '#51495f',
            1.2,
          );
          softPoly(
            [
              [0, 24],
              [66, 0],
              [66, 8],
              [0, 32],
            ],
            '#393646',
            1.2,
          );
          softPoly(
            [
              [-49, -7],
              [0, -23],
              [49, -7],
              [0, 10],
            ],
            '#b4a6b2',
            1.5,
          );
          softPoly(
            [
              [-24, -10],
              [-24, -53],
              [0, -63],
              [25, -53],
              [25, -10],
              [0, -1],
            ],
            '#65576e',
            2,
          );
          softPoly(
            [
              [0, -63],
              [25, -53],
              [25, -10],
              [0, -1],
            ],
            '#453e53',
            1.2,
          );
          for (const x of [-17, 17])
            line(
              [
                [x, -14],
                [x, -49],
              ],
              '#c1a168',
              2,
            );
          art_insignia.shield(ctx,(a,h)=>[a,-h],30,.94);
          fillOval(0, -61, 34, 10, '#c1a168', 1);
          for (const x of [-16, 16]) {
            fillOval(x, -43, 2.5, 2.5, '#d3b574', 1);
            fillOval(x, -20, 2.5, 2.5, '#d3b574', 1);
          }
          line([[-7, -17], [7, -17]], '#b79c70', 1.5);
          // Bronze astronomical rings, with a single clear silhouette.
          for (const [rx, ry, angle] of [
            [47, 24, -0.55],
            [25, 48, 0.35],
            [47, 42, 0.2],
          ]) {
            ctx.save();
            ctx.translate(0, -102);
            ctx.rotate(angle);
            ctx.strokeStyle = '#58452e';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#c9ac71';
            ctx.lineWidth = 2.6;
            ctx.stroke();
            ctx.restore();
          }
          fillOval(0, -102, 14, 14, '#6a597f', 1);
          fillOval(-4, -107, 7, 6, '#b4a3c6', 0.8);
          line(
            [
              [-22, -57],
              [23, -146],
            ],
            '#d7b777',
            3,
          );
          fillOval(24, -148, 4, 4, '#f2d99d', 1);
          for (const [x, y] of [
            [-43, -115],
            [39, -83],
            [-11, -146],
          ])
            fillOval(x, y, 3, 3, '#e4ca8c', 1);
          break;
        case 'barricade':
        case 'replacement-stakes':
          if(region===3 && kind==='replacement-stakes'){
            // Spare posts are tied flat for transport, not planted as a wall.
            for(let i=0;i<4;i++){
              const x=i*4-8, y=i*2;
              timber([x-22,y+5],[x+20,y-9],4,'#b29466');
              poly([[x+18,y-11],[x+26,y-11],[x+20,y-7]],'#e0c395');
            }
            for(const x of [-12,8])line([[x-7,-x/3-3],[x+6,-x/3+7]],'#574533',3);
            break;
          }
          for (const [x, h] of [
            [-26, 28],
            [-13, 34],
            [1, 29],
            [14, 37],
            [27, 31],
          ]) {
            poly(
              [
                [x - 3, 13],
                [x - 3, 13 - h],
                [x, 7 - h],
                [x + 4, 12 - h],
                [x + 4, 13],
              ],
              kind === 'replacement-stakes' ? '#b29466' : '#806d50',
            );
            line(
              [
                [x, 11 - h],
                [x + 1, 10],
              ],
              '#c5ab79',
              0.9,
            );
            fillOval(x + 1, 13, 6, 2, '#6d7358', 0.25);
          }
          if (kind === 'barricade') {
            timber([-31, -2], [31, 4], 5);
            for (const x of [-24, 0, 24])
              line(
                [
                  [x - 3, -5],
                  [x + 3, 5],
                ],
                '#c7b184',
                2,
              );
            timber([-24, 3], [-35, 16], 4);
          }
          break;
        case 'road-ruts':
          for (const y of [-3, 7]) {
            line(
              [
                [-33, y],
                [-18, y + 1],
                [-4, y - 2],
                [12, y],
                [31, y - 1],
              ],
              '#847455',
              2.5,
            );
            line(
              [
                [-32, y + 2],
                [-15, y + 3],
                [4, y],
                [29, y + 1],
              ],
              '#b1a27b',
              0.9,
            );
          }
          break;
        case 'road-patch':
          softPoly(
            [
              [-31, 3],
              [-18, -8],
              [-3, -5],
              [13, -10],
              [30, 1],
              [16, 10],
              [-8, 12],
            ],
            '#9b8e6c',
            4,
          );
          for (const [x, y] of [
            [-20, 1],
            [-10, 5],
            [3, -3],
            [15, 2],
            [5, 8],
          ]) {
            fillOval(x, y, 1.9, 1, '#b9ab87');
          }
          line(
            [
              [-23, 3],
              [-5, 1],
              [18, 3],
            ],
            '#b5a781',
            1,
          );
          break;
        case 'stacked-lumber':
          for (const [x, y, w] of [
            [-7, 8, 51],
            [2, 2, 55],
            [-5, -4, 48],
          ]) {
            boards(x - w / 2, y - 5, w, 7, '#a8895b', true);
            poly(
              [
                [x + w / 2, y - 5],
                [x + w / 2 + 4, y - 8],
                [x + w / 2 + 4, y - 1],
                [x + w / 2, y + 2],
              ],
              '#d1b685',
            );
            line(
              [
                [x + w / 2 + 1, y - 5],
                [x + w / 2 + 3, y - 4],
              ],
              '#8f7850',
              0.7,
            );
          }
          for (const x of [-14, 14])
            line(
              [
                [x, -9],
                [x, 12],
              ],
              '#685f46',
              2.5,
            );
          break;
        case 'repair-brace':
          timber([-21, 15], [-21, -31], 7);
          timber([22, 15], [22, -31], 7);
          timber([-24, -31], [25, -31], 7);
          timber([-20, 12], [20, -28], 6);
          for (const x of [-20, 20]) softRect(x - 4, -23, 8, 4, '#8c9685', 1);
          break;
        case 'broken-cart':
          timber([-28, 2], [10, 13], 5, '#665b43');
          craftAt(-24, 15, 1, () => {
            ctx.rotate(-0.3);
            ctx.scale(1, 0.65);
            wheel(0, 0, 12, true);
          });
          wheel(22, 10, 10);
          softPoly(
            [
              [-30, -15],
              [-7, -16],
              [-3, -7],
              [4, -12],
              [28, -14],
              [27, 7],
              [2, 7],
              [-4, 3],
              [-8, 9],
              [-27, 6],
            ],
            '#8f704d',
            0.7,
          );
          line(
            [
              [-26, -10],
              [-9, -10],
            ],
            '#c7a673',
            1,
          );
          line(
            [
              [5, -8],
              [24, -9],
            ],
            '#c7a673',
            1,
          );
          line(
            [
              [-7, -12],
              [-1, -3],
              [-8, 7],
            ],
            '#4d4b37',
            2,
          );
          timber([-20, -8], [11, 14], 4, '#bc9d6b');
          timber([13, 7], [35, 17], 3, '#8b7150');
          timber([27, -8], [44, 2], 4);
          break;
        case 'wagon-wheel':
          wheel(0, 0, 23);
          line(
            [
              [-17, -13],
              [-14, -16],
            ],
            '#c7b082',
            1.3,
          );
          break;
        case 'charred-foundation':
          for (const [a, b] of [
            [
              [-31, -3],
              [7, -14],
            ],
            [
              [7, -14],
              [31, 0],
            ],
            [
              [31, 0],
              [-5, 14],
            ],
            [
              [-5, 14],
              [-31, -3],
            ],
          ]) {
            timber(a, b, 6, '#575046');
            rockPiece(a[0], a[1], 5, 5, true);
          }
          softPoly(
            [
              [-21, 0],
              [3, -7],
              [22, 1],
              [-3, 10],
            ],
            '#827c6c',
            3,
          );
          break;
        case 'patched-fence':
          for (const x of [-25, 0, 25]) timber([x, 14], [x, -23], 4, '#76644b');
          timber([-28, -13], [29, -13], 4, '#786a52');
          timber([-28, 2], [29, 2], 4, '#786a52');
          timber([-15, -17], [14, 8], 5, '#ba9c6b');
          for (const [x, y] of [
            [-12, -14],
            [10, 5],
          ])
            oval(x, y, 1, 1, '#505a49');
          break;
        case 'checkpoint-standard':
          flag(region === 4 || region === 3);
          softRect(-22, 11, 10, 5, '#727b6a', 1);
          break;
        case 'chain-anchor':
          rockPiece(-17, 5, 15, 26, true);
          oval(-14, -2, 7, 5, '#96a095');
          oval(-14, -2, 3, 2, '#4a5b51');
          chainLinks(-9, 4, 7);
          break;
        case 'royal-launch-platform':
          boards(-36, -1, 72, 13, '#817358');
          poly(
            [
              [-36, -1],
              [-15, -14],
              [40, -14],
              [36, -1],
            ],
            '#b1a179',
          );
          for (const x of [-25, 24]) {
            timber([x, 10], [x, 24], 7);
            timber([x, 20], [x * 0.4, 9], 4);
            oval(x, -2, 5, 3, '#a4b0a1');
            oval(x, -2, 2, 1, '#54665c');
          }
          line(
            [
              [-31, 0],
              [31, 0],
            ],
            '#d0b987',
            1.3,
          );
          for (const x of [-25, -13, -1, 11, 23])
            line(
              [
                [x + 13, -12],
                [x, -2],
              ],
              '#72694f',
              0.8,
            );
          break;
        case 'handler-station':
          ledgerDesk();
          for (const x of [-25, 25]) {
            timber([x, 11], [x, -30], 3);
            line(
              [
                [x, -26],
                [x + 3, -26],
                [x + 3, -20],
              ],
              '#9ca695',
              1.5,
            );
          }
          sack(24, 10, 0.65, '#947c5b');
          break;
        case 'feed-crate':
          crateBody(0, 2, 1.1);
          softRect(-19, -16, 37, 12, '#5c6047', 2);
          sack(-9, -10, 0.7);
          sack(11, -8, 0.65);
          for (const x of [-17, 0, 17])
            line(
              [
                [x, -10],
                [x + 6, -7],
              ],
              '#c2ad75',
              1,
            );
          break;
        case 'containment-post':
          blockwork(-12, 6, 24, 10, '#6f796e');
          softRect(-7, -35, 14, 44, '#697b76', 2);
          for (const y of [-28, -11, 4]) {
            softRect(-11, y, 22, 6, '#a5afa0', 1);
            for (const x of [-7, 7]) oval(x, y + 3, 1.2, 1.2, '#5d6f65');
          }
          oval(4, -17, 5, 4, '#b0b8a6');
          chainLinks(7, -15, 4);
          break;
        case 'claw-scrape':
          for (const [y, left, right] of [
            [-5, -28, 25],
            [3, -25, 29],
            [11, -23, 23],
          ]) {
            shaped(
              '#695953',
              () => {
                ctx.moveTo(left, y + 2);
                ctx.quadraticCurveTo(0, y - 1, right, y - 5);
                ctx.lineTo(right - 5, y - 2);
                ctx.quadraticCurveTo(0, y + 2, left, y + 2);
              },
              0.4,
            );
            line(
              [
                [left + 7, y + 3],
                [3, y],
                [right - 4, y - 2],
              ],
              '#b19479',
              0.7,
            );
          }
          break;
        case 'dragon-perch':
          rockPiece(0, 8, 38, 36, true);
          rockPiece(-24, 10, 18, 13, true);
          rockPiece(25, 10, 17, 17, true);
          for (const x of [-13, 1, 12])
            line(
              [
                [x - 3, -4],
                [x + 3, 1],
              ],
              '#443e4a',
              1.7,
            );
          line(
            [
              [-25, -7],
              [-7, -17],
              [15, -12],
            ],
            '#9c8f9e',
            1.4,
          );
          break;
        default:
          return false;
      }
      return true;
    }

    function decoration(kind) {
      craftedDecoration(kind);
    }

    function landmark() {
      if (craftedLandmark()) return;
      switch (e.id) {
        case 'orchard':
          for (const x of [-18, 0, 18]) {
            rect(x - 2, -9, 4, 21, '#76573d');
            oval(x, -18, 10, 8, '#58794f');
            glint(x + 3, -18, '#cf8a67', 1.6);
          }
          line(
            [
              [-30, 12],
              [30, 12],
            ],
            '#8f7656',
            2,
          );
          break;
        case 'den-ruins':
          rect(-24, -12, 15, 26, '#878b80');
          rect(8, -22, 17, 36, '#777d76');
          line(
            [
              [-25, -13],
              [-12, -26],
              [0, -16],
              [14, -29],
              [27, -18],
            ],
            '#a3a895',
            3,
          );
          break;
        case 'mill-pond':
        case 'night-site':
          oval(0, 7, 31, 12, '#538c94');
          for (const x of [-23, -15, 17, 24])
            line(
              [
                [x, 10],
                [x, -9],
              ],
              '#718b66',
              2,
            );
          if (e.id === 'night-site') {
            line(
              [
                [0, -4],
                [0, -30],
              ],
              '#9b835d',
              3,
            );
            glint(0, -33, '#e7c46f', 3);
          }
          break;
        case 'cache':
          // Simple fallback silhouette: timber depot platform, not a chest.
          rect(-29, -4, 58, 15, '#8a6e51');
          rect(-28, -29, 4, 35, '#684e3a');
          rect(24, -29, 4, 35, '#684e3a');
          poly(
            [
              [-34, -26],
              [-25, -38],
              [25, -38],
              [34, -26],
            ],
            '#737b60',
          );
          rect(-22, -14, 20, 12, '#96734f');
          rect(5, -17, 16, 15, '#b3a07b');
          line(
            [
              [-30, -26],
              [30, -26],
            ],
            '#b8a083',
            2,
          );
          break;
        case 'wagon':
        case 'convoy':
          rect(-28, -10, 56, 19, '#987752');
          for (const x of [-18, 18]) oval(x, 11, 8, 8, '#4f534d');
          poly(
            [
              [-25, -12],
              [-17, -31],
              [18, -31],
              [26, -12],
            ],
            '#b9a274',
          );
          line(
            [
              [26, -5],
              [41, -14],
            ],
            '#80654a',
            3,
          );
          break;
        case 'watch':
          for (const x of [-20, 20])
            line(
              [
                [x, 13],
                [x, -34],
              ],
              '#796246',
              4,
            );
          rect(-27, -37, 54, 9, '#a3845d');
          line(
            [
              [-24, -19],
              [24, -19],
            ],
            '#a3845d',
            3,
          );
          line(
            [
              [0, -36],
              [0, -55],
            ],
            '#c0a979',
            2,
          );
          break;
        case 'dock':
          oval(-20, 9, 18, 7, '#527f87');
          for (const y of [-6, 1, 8])
            line(
              [
                [-6, y],
                [30, y],
              ],
              '#a0835c',
              4,
            );
          for (const x of [-5, 30])
            line(
              [
                [x, -10],
                [x, 13],
              ],
              '#765f48',
              3,
            );
          break;
        case 'lookout':
          for (const [x, y, r] of [
            [-9, 6, 9],
            [2, -1, 11],
            [12, 6, 8],
          ])
            oval(x, y, r, r * 0.55, '#7f8278');
          line(
            [
              [0, -10],
              [0, -45],
            ],
            '#8e7b5d',
            3,
          );
          poly(
            [
              [2, -44],
              [24, -40],
              [2, -28],
            ],
            '#8c765c',
          );
          break;
        case 'ore':
          for (const [x, y] of [
            [-12, 4],
            [0, -5],
            [12, 5],
          ])
            poly(
              [
                [x - 7, y + 7],
                [x - 5, y - 11],
                [x, y - 19],
                [x + 7, y - 8],
                [x + 8, y + 7],
              ],
              '#8b8c82',
            );
          for (const x of [-11, 2, 12]) glint(x, -4, '#c2a878', 1.4);
          break;
        case 'tower':
          rect(-18, -34, 36, 49, '#858b83');
          rect(-23, -42, 13, 11, '#a0a493');
          rect(9, -42, 14, 11, '#a0a493');
          poly(
            [
              [-8, -33],
              [5, -47],
              [17, -31],
              [7, -20],
            ],
            '#536157',
          );
          break;
        case 'shrine':
          rect(-23, -16, 46, 30, '#746e69');
          for (const x of [-17, 11]) rect(x, -34, 7, 22, '#8c877e');
          poly(
            [
              [-26, -18],
              [0, -42],
              [27, -18],
            ],
            '#8d8172',
          );
          line(
            [
              [-6, -17],
              [7, -5],
              [-5, 7],
            ],
            '#a26d57',
            2,
          );
          break;
        case 'overlook':
          for (const x of [-24, 0, 24])
            line(
              [
                [x, 13],
                [x, -16],
              ],
              '#85715b',
              3,
            );
          line(
            [
              [-26, -12],
              [26, -12],
            ],
            '#b29b73',
            3,
          );
          for (const [x, y, r] of [
            [-10, 7, 7],
            [5, 4, 8],
          ])
            oval(x, y, r, r * 0.5, '#6d6a63');
          break;
        case 'checkpoint':
          for (const x of [-26, -9, 9, 26]) {
            rect(x - 3, -14, 6, 29, '#665048');
            poly(
              [
                [x - 3, -14],
                [x, -25],
                [x + 3, -14],
              ],
              '#896a53',
            );
          }
          line(
            [
              [-30, -5],
              [30, 5],
            ],
            '#a48462',
            5,
          );
          line(
            [
              [21, -23],
              [21, -47],
            ],
            '#9a825f',
            3,
          );
          poly(
            [
              [23, -45],
              [42, -41],
              [23, -31],
            ],
            '#8b5f58',
          );
          break;
        case 'foundry':
          rect(-26, -15, 52, 30, '#67645f');
          rect(-19, -30, 15, 18, '#80776c');
          rect(7, -37, 14, 25, '#746f69');
          oval(0, 6, 19, 7, '#4f4742');
          for (const x of [-8, 0, 8]) glint(x, 1, '#db8751', 2);
          break;
        case 'shelf':
          for (const [x, h, c] of [
            [-14, 23, '#776a91'],
            [0, 34, '#9a87b3'],
            [15, 19, '#6b6384'],
          ])
            poly(
              [
                [x - 6, 12],
                [x - 5, 12 - h],
                [x, 7 - h],
                [x + 6, 12 - h],
                [x + 6, 12],
              ],
              c,
            );
          glint(0, -25, '#d9c8e8', 2);
          break;
        case 'siege':
          poly(
            [
              [-27, 13],
              [0, -34],
              [28, 13],
            ],
            '#8a6e60',
          );
          line(
            [
              [0, -31],
              [0, 12],
            ],
            '#5e5048',
            3,
          );
          rect(19, -13, 22, 26, '#665047');
          line(
            [
              [30, -13],
              [30, -40],
            ],
            '#9b805b',
            3,
          );
          poly(
            [
              [31, -39],
              [48, -34],
              [31, -25],
            ],
            '#795463',
          );
          break;
        case 'fortress-gate':
          rect(-34, -35, 68, 50, '#565966');
          rect(-18, -23, 36, 38, '#252830');
          for (const x of [-31, 24]) rect(x, -45, 8, 60, '#707381');
          poly(
            [
              [-38, -37],
              [0, -62],
              [38, -37],
            ],
            '#656674',
          );
          break;
        case 'goblin-camp':
          poly(
            [
              [-28, 12],
              [-6, -29],
              [12, 12],
            ],
            '#8e7455',
          );
          poly(
            [
              [-5, 12],
              [17, -24],
              [32, 12],
            ],
            '#756349',
          );
          oval(-16, 9, 9, 4, '#4e463d');
          glint(-16, 5, '#e5a75e', 1.6);
          rect(17, -2, 15, 13, '#8b6b49');
          break;
        case 'mire-nests':
          oval(0, 8, 31, 13, '#586a58');
          for (let x = -26; x <= 26; x += 8)
            line(
              [
                [x, 10],
                [x + 4, -4],
              ],
              '#82785e',
              2,
            );
          for (const [index, [x, y, r, color]] of [
            [-8, 3, 7, '#7c876d'],
            [9, 4, 6, '#6f7c66'],
          ].entries()) {
            const motion = ambientAnimalPose(e, index, e.ambientTime);
            oval(x + motion.x, y + motion.y, r, r * 0.7, color);
          }
          break;
        case 'wolf-den':
          poly(
            [
              [-31, 11],
              [-22, -16],
              [-5, -32],
              [16, -25],
              [31, 10],
            ],
            '#747970',
          );
          poly(
            [
              [-17, 10],
              [-12, -9],
              [0, -19],
              [14, -7],
              [19, 10],
            ],
            '#2e3732',
          );
          for (const [x, y] of [
            [-23, 5],
            [22, 6],
          ])
            oval(x, y, 7, 4, '#8c8978');
          break;
        case 'ogre-hearth':
          oval(0, 8, 25, 9, '#5a5147');
          for (const x of [-11, 0, 11])
            poly(
              [
                [x - 5, 7],
                [x, -10],
                [x + 5, 7],
              ],
              '#bd7b4f',
            );
          rect(-30, -8, 14, 23, '#777a72');
          rect(18, -10, 15, 25, '#777a72');
          break;
        case 'orc-bivouac':
          poly(
            [
              [-30, 12],
              [0, -39],
              [31, 12],
            ],
            '#77584f',
          );
          line(
            [
              [0, -36],
              [0, 13],
            ],
            '#614f46',
            3,
          );
          rect(16, -8, 20, 20, '#665047');
          line(
            [
              [26, -12],
              [26, -41],
            ],
            '#9a825f',
            3,
          );
          poly(
            [
              [28, -39],
              [43, -35],
              [28, -28],
            ],
            '#8b5f58',
          );
          break;
        case 'ash-roost':
          oval(0, 8, 31, 13, '#4f4a51');
          for (const x of [-23, -11, 0, 12, 24])
            line(
              [
                [x, 10],
                [x + 4, -7],
              ],
              '#6a5a50',
              2,
            );
          poly(
            [
              [-7, 4],
              [0, -15],
              [8, 4],
            ],
            '#7a6d83',
          );
          glint(0, -8, '#c58d67', 1.6);
          break;
        case 'crown-barracks':
          rect(-33, -19, 66, 34, '#5b5d68');
          for (const x of [-30, -14, 14, 30]) rect(x - 3, -29, 6, 44, '#4d4e59');
          poly(
            [
              [-38, -28],
              [-22, -47],
              [24, -47],
              [38, -28],
            ],
            '#505969',
          );
          rect(-13, -8, 26, 23, '#2d3038');
          poly(
            [
              [-5, -37],
              [0, -45],
              [5, -37],
              [0, -29],
            ],
            '#9b87ad',
          );
          break;
        default:
          if (/pond|shore|dock/i.test(e.name)) {
            oval(0, 5, 28, 10, '#528b94');
            for (const x of [-16, 0, 16])
              line(
                [
                  [x, -6],
                  [x, 12],
                ],
                '#b5a47a',
                3,
              );
          } else if (e.icon === '🏕️')
            poly(
              [
                [-24, 12],
                [0, -30],
                [25, 12],
              ],
              '#b8aa7a',
            );
          else {
            blockwork(-12, -25, 24, 38, '#999d8c', 9);
            poly(
              [
                [-15, -26],
                [0, -42],
                [16, -26],
              ],
              '#b0b6a2',
            );
            line(
              [
                [-4, -22],
                [5, -10],
                [-3, 3],
              ],
              '#65736a',
            );
          }
      }
    }
    function captiveScene() {
      const smith = ['crypt', 'mine', 'cindermaw'].includes(e.family),
        role = e.workKind || (smith ? 'smith' : e.family === 'archive' ? 'alchemist' : 'teacher');
      if (e.workstation === 'equipment-repair') {
        craftAt(0, 7, 1, () => table(65));
        softPoly(
          [
            [-26, -7],
            [-16, -13],
            [-7, -7],
            [-9, 2],
            [-23, 2],
          ],
          '#a5b0aa',
          2,
        );
        if (!rescued) {
          specialist({ ...e, kind: 'smith' });
          grip(17, -5);
          softRect(28, -3, 7, 9, gold, 1);
          chainLinks(30, 7, 3);
        }
        return;
      }
      if (e.presentation === 'mobile-forge') {
        if (!rescued) {
          craftAt(36, 7, 0.75, () => {
            cartBody();
            blockwork(-17, -25, 34, 22, '#7c8174', 6);
            softRect(-12, -23, 24, 13, '#383d33', 2);
            coals(0, -15, 0.6);
            flame(0, -15, 0.4);
            line(
              [
                [-18, -25],
                [18, -25],
              ],
              '#b5b4a2',
              3,
            );
            craftAt(15, -12, 0.45, () => rack(true));
          });
          specialist({ ...e, kind: 'smith' });
          grip(17, -5);
        }
        return;
      }
      if (e.presentation === 'mobile-captive') {
        if (!rescued) {
          specialist({ ...e, kind: role });
          softRect(10, -17, 10, 13, '#c8ba97', 2);
          paper(11, -15, 7);
          grip(14, -6);
          line(
            [
              [10, -3],
              [18, -1],
            ],
            '#7f6c4e',
            1.2,
          );
        }
        return;
      }
      if (e.presentation === 'workstation') {
        craftAt(29, 1, 0.7, () => {
          if (role === 'alchemist') {
            table(42);
            for (const x of [-12, 2, 15]) bottle(x, -13, '#93b4a1', 0.65);
          } else rack(true);
        });
        if (!rescued) {
          specialist({ ...e, kind: role });
          softRect(-29, -3, 7, 9, '#ac9c76', 1);
          chainLinks(-27, 6, 3);
        }
        return;
      }
      // Frame behind the person; door uprights leave a deliberate open face window.
      boards(-25, -44, 50, 60, '#615f4d');
      softRect(-21, -40, 42, 53, '#293d34', 1);
      for (const x of [-25, 25]) {
        timber([x, 15], [x, -45], 4, '#897c5b');
        line(
          [
            [x + 1, -38],
            [x + 1, 11],
          ],
          '#a49a76',
          0.8,
        );
      }
      if (!rescued) specialist({ ...e, kind: role });
      if (!rescued) {
        for (const x of [-20, -11, 11, 20])
          line(
            [
              [x, -40],
              [x, 14],
            ],
            '#a2ada0',
            2.1,
          );
        line(
          [
            [-23, -41],
            [23, -41],
          ],
          '#bfc3ac',
          3,
        );
        line(
          [
            [-22, -15],
            [22, -15],
          ],
          '#8f9d8e',
          2,
        );
        line(
          [
            [-23, 14],
            [23, 14],
          ],
          '#bfc3ac',
          3,
        );
        for (const y of [-31, 4]) softRect(-25, y, 7, 4, '#a9ae98', 0.7);
        softRect(8, -6, 8, 9, '#c6a86a', 1);
        oval(12, -2, 1, 1.4, '#6c654a');
      } else {
        poly(
          [
            [24, -41],
            [37, -33],
            [37, 19],
            [24, 14],
          ],
          '#687d6d',
        );
        for (const x of [28, 33])
          line(
            [
              [x, -34],
              [x, 14],
            ],
            '#acb7a1',
            1.6,
          );
        line(
          [
            [25, -12],
            [36, -7],
          ],
          '#c0c3a7',
          1.4,
        );
      }
    }
    function basketBody() {
      shaped('#a78d60', () => {
        ctx.moveTo(-19, -3);
        ctx.lineTo(19, -3);
        ctx.lineTo(14, 14);
        ctx.quadraticCurveTo(0, 19, -14, 14);
      });
      for (const y of [1, 5, 9, 13])
        line(
          [
            [-17 + y * 0.2, y],
            [17 - y * 0.2, y],
          ],
          '#6a6346',
          0.9,
        );
      for (const x of [-12, -5, 3, 11])
        line(
          [
            [x, -2],
            [x * 0.75, 14],
          ],
          '#d0b785',
          0.8,
        );
      oval(0, -3, 19, 4, '#b9a16f');
      oval(0, -4, 15, 2, '#5f674d');
      ctx.strokeStyle = '#c7ae7d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -3);
      ctx.bezierCurveTo(-13, -27, 13, -27, 14, -3);
      ctx.stroke();
    }
    function craftedNode() {
      if (e.tribute && e.concealedTribute) {
        // Discovery exposes the reserve inside ordinary Crown stores; no burial mound.
        if (e.storageStyle === 'signal-store') {
          boards(-30, -20, 60, 36, '#727c70');
          rect(-25, -16, 50, 26, '#343e36');
          craftAt(0, 6, 0.7, () => chest(true));
          line(
            [
              [-26, -15],
              [-17, -7],
            ],
            '#a9ae97',
            3,
          );
        } else if (e.storageStyle === 'ore-store') {
          crateBody(-16, 9, 0.85);
          craftAt(8, 3, 0.7, () => chest(true));
          poly(
            [
              [-29, -28],
              [-8, -33],
              [27, -23],
              [23, -13],
              [-6, -17],
            ],
            '#707b62',
          );
          line(
            [
              [-27, -27],
              [-7, -19],
              [23, -15],
            ],
            '#b3ac85',
            1.5,
          );
        } else if (e.storageStyle === 'haul-store') {
          crateBody(0, 5, 1.1);
          rect(-17, -6, 34, 17, '#3a4135');
          craftAt(0, 6, 0.62, () => chest(true));
          timber([-26, -19], [25, -25], 4);
        } else {
          craftAt(-12, 2, 0.7, () => chest(true));
          crateBody(21, 8, 0.62);
          paper(18, -15, 19);
          line(
            [
              [-24, 15],
              [27, 15],
            ],
            '#6c5a3c',
            3,
          );
        }
      } else if (e.tribute || e.icon === '🪙') {
        chest(true, 0.9);
      } else if (e.icon === '🪵') craftedDecoration('woodpile');
      else if (e.icon === '🧺') basketBody();
      else if (e.icon === '💎') craftAt(0, 4, 0.8, () => craftedDecoration('crystal-cluster'));
      else {
        rockPiece(0, 9, 23, 29);
        for (const [x, y] of [
          [-11, -5],
          [4, -12],
          [13, 1],
        ]) {
          line(
            [
              [x - 3, y - 3],
              [x, y],
              [x - 2, y + 5],
            ],
            '#bec0a0',
            2,
          );
          line(
            [
              [x, y],
              [x + 3, y + 2],
            ],
            '#d3b078',
            1,
          );
        }
      }
      workDetails(e.sceneRole);
    }
    function craftedWork(role) {
      if (!role) return;
      if (role === 'submerged') {
        fillOval(0, 7, 34, 7, '#6eaba1', 0.3);
        for (const [x, y] of [
          [-18, 3],
          [13, 9],
        ])
          line(
            [
              [x - 8, y],
              [x, y + 1],
              [x + 7, y],
            ],
            '#c0d6bc',
            1,
          );
        return;
      }
      // Supports touch the resource; tools no longer float as disconnected glyphs.
      timber([-24, -9], [24, -9], 3, '#9b8b63');
      for (const x of [-20, 20]) timber([x, -9], [x, 3], 2.2, '#827957');
      switch (role) {
        case 'pages':
          for (const [x, y] of [
            [-16, -30],
            [-3, -33],
            [11, -28],
          ]) {
            paper(x, y, 11);
            line(
              [
                [x + 2, y - 1],
                [x + 2, y + 1],
              ],
              '#8a7750',
              1.6,
            );
          }
          break;
        case 'alchemy':
          for (const [x, c] of [
            [-16, '#98b9a5'],
            [0, '#b8a37f'],
            [16, '#8eacbc'],
          ])
            bottle(x, -16, c, 0.85);
          break;
        case 'pump':
          softRect(-10, -30, 20, 23, '#8eaaa1', 4);
          oval(0, -29, 10, 4, '#bdc4a7');
          line(
            [
              [0, -30],
              [0, -43],
              [17, -43],
            ],
            '#b9a47a',
            4,
          );
          oval(0, -36, 4, 4, '#72887b');
          line(
            [
              [10, -15],
              [24, -13],
              [29, 7],
            ],
            '#5b7d76',
            5,
          );
          for (const [x, y] of [
            [11, -15],
            [24, -13],
          ])
            oval(x, y, 3, 3, '#b9c6ad');
          line(
            [
              [29, 7],
              [28, 13],
            ],
            '#a9d1bd',
            2,
          );
          break;
        case 'construction':
          for (const [x, y] of [
            [-12, -15],
            [1, -11],
            [12, -16],
          ])
            timber([x - 9, y + 14], [x + 7, y - 8], 4, '#c0a577');
          line(
            [
              [13, -11],
              [22, -20],
            ],
            '#766a49',
            3,
          );
          softRect(17, -25, 14, 6, '#9aa99b', 1);
          break;
        case 'preservation':
          softRect(-23, -13, 46, 6, '#9b8a62', 1);
          for (const x of [-14, 1, 16]) {
            restingObject(x, -13, 3, () => bottle(0, -3.8, '#afbf9b', 0.65));
            line(
              [
                [x - 3, -25],
                [x + 3, -25],
              ],
              '#8c7852',
              2,
            );
          }
          softRect(-14, -10, 25, 5, '#e0d1ad', 2);
          line(
            [
              [-10, -9],
              [7, -8],
            ],
            '#a9ac8c',
            0.8,
          );
          break;
        case 'fish-study':
          softRect(-24, -17, 46, 10, '#9d8e66', 2);
          shaped('#a5b9a6', () => {
            ctx.moveTo(-20, -13);
            ctx.quadraticCurveTo(-7, -23, 4, -13);
            ctx.lineTo(12, -18);
            ctx.lineTo(11, -8);
            ctx.lineTo(3, -11);
            ctx.quadraticCurveTo(-8, -5, -20, -13);
          });
          oval(-16, -14, 1, 1, '#3a594a');
          line(
            [
              [-11, -17],
              [-8, -10],
            ],
            '#647e6c',
            1,
          );
          for (const x of [14, 17, 20])
            line(
              [
                [x, -15],
                [x, -11],
              ],
              '#d3c9a4',
              0.7,
            );
          break;
        case 'coin-accounting':
          for (const [x, y] of [
            [-15, -15],
            [-5, -12],
            [6, -16],
          ]) {
            oval(x, y, 4, 2.4, '#a28d53');
            oval(x, y - 2, 4, 2, '#d6c07e');
            line(
              [
                [x - 2, y - 3],
                [x + 1, y - 3],
              ],
              '#edda9e',
              0.7,
            );
          }
          softRect(9, -23, 16, 7, '#6d6850', 1);
          paper(10, -24, 13);
          break;
      }
    }
    function craftedDefense() {
      if (e.roostWall) return roostWall();
      if (e.stronghold === 'raider-drill-redoubt' && e.id?.includes('-wall-')) return raiderPalisade();
      const stone = e.structure === 'stonewall',
        style = e.strongholdDefenseStyle;
      if (stone) {
        blockwork(-28, -28, 56, 42, '#929b8a', 9);
        poly(
          [
            [-31, -31],
            [26, -31],
            [31, -25],
            [-30, -25],
          ],
          '#b4bba6',
        );
        for (const x of [-26, -7, 13]) blockwork(x, -36, 12, 9, '#a5ad98', 8);
      } else {
        for (const [x, h] of [
          [-24, 46],
          [-12, 51],
          [0, 47],
          [12, 50],
          [24, 45],
        ]) {
          poly(
            [
              [x - 4, 14],
              [x - 4, 14 - h],
              [x, 6 - h],
              [x + 4, 14 - h],
              [x + 4, 14],
            ],
            '#967c55',
          );
          line(
            [
              [x + 1, 12 - h],
              [x + 1, 12],
            ],
            '#c4ac79',
            0.8,
          );
        }
        for (const y of [-16, 4]) {
          timber([-28, y], [28, y], 5, '#74664a');
          for (const x of [-24, 0, 24])
            line(
              [
                [x - 3, y - 4],
                [x + 3, y + 4],
              ],
              '#c1ad7c',
              1.6,
            );
        }
      }
      if (style === 'fort') {
        if (stone) blockwork(-29, -39, 58, 10, '#acb6a4', 8);
        else {
          boards(-28, -39, 56, 11, '#ae956b', true);
          for (const side of [-1, 1]) timber([side * 22, -30], [side * 10, -39], 3);
        }
        for (const x of [-25, -10, 5, 20])
          softRect(x, -45, 10, 9, stone ? '#8e9d8c' : '#9a7d53', 1);
        if (e.fortCorner) {
          blockwork(-21, -59, 42, 30, stone ? '#82917e' : '#8f7958', 8);
          craftedRoof(24, -59, -75, stone ? 2 : 0);
          for (const x of [-12, 12]) recessedDoor(x, -54, 7, 13, true);
        }
      } else if (style === 'ruin') {
        if (stone) {
          for (const [x, y] of [
            [-19, -32],
            [3, -35],
            [19, -27],
          ])
            rockPiece(x, y, 9, 10);
          line(
            [
              [-14, -27],
              [-10, -16],
              [-16, -7],
              [-6, 1],
            ],
            '#4c5a4b',
            2,
          );
          rockPiece(-20, 12, 11, 7);
          rockPiece(20, 13, 8, 7);
        } else {
          for (const x of [-18, 6, 22]) {
            softPoly(
              [
                [x - 4, -32],
                [x, -22],
                [x + 3, -33],
                [x + 5, -25],
                [x + 4, -10],
              ],
              '#5d5842',
              0.4,
            );
            timber([x - 6, -6], [x + 5, 5], 3, '#c0a277');
          }
          timber([-27, 4], [20, 10], 4, '#685a41');
        }
      } else if (style === 'habitat') {
        for (let y = -24; y < 5; y += 5) {
          ctx.strokeStyle = y % 2 ? '#9c9970' : '#b2a57b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-25, y);
          ctx.quadraticCurveTo(-6, y - 3, 6, y + 1);
          ctx.quadraticCurveTo(17, y + 4, 26, y);
          ctx.stroke();
        }
        for (const x of [-21, -6, 9, 23]) {
          timber([x, 10], [x, -36], 2, '#95896a');
          line(
            [
              [x - 3, -18],
              [x + 3, -12],
            ],
            '#d0bf8f',
            1.4,
          );
        }
        foliage(17, 12, 11, 6, '#72855d');
      }
    }
    function draftAnimal(camel = false) {
      const hide = camel ? '#b29b75' : '#a58966',
        light = camel ? '#c6b18a' : '#bda17a';
      for (const [x, y] of [
        [-18, 0],
        [-6, 1],
        [12, 0],
        [25, -1],
      ]) {
        shaped(hide, () => {
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.quadraticCurveTo(x + 4, 10, x + 1, 13);
          ctx.lineTo(x + 3, 24);
          ctx.lineTo(x - 3, 24);
          ctx.lineTo(x - 4, 13);
        });
        oval(x, 25, 5, 2.8, '#484538');
        line(
          [
            [x - 2, 12],
            [x + 2, 12],
          ],
          '#d0ba92',
          1,
        );
      }
      shaped(hide, () => {
        ctx.moveTo(-26, -7);
        ctx.bezierCurveTo(-35, -27, -5, -31, 19, -23);
        ctx.quadraticCurveTo(34, -18, 28, 1);
        ctx.quadraticCurveTo(7, 11, -25, 3);
      });
      oval(-18, -6, 11, 14, hide);
      oval(21, -7, 10, 15, hide);
      if (camel)
        for (const x of [-13, 11]) {
          shaped(light, () => {
            ctx.moveTo(x - 10, -22);
            ctx.quadraticCurveTo(x - 9, -46, x + 2, -40);
            ctx.quadraticCurveTo(x + 10, -38, x + 11, -22);
          });
        }
      shaped(light, () => {
        ctx.moveTo(19, -17);
        ctx.quadraticCurveTo(29, -29, 32, camel ? -49 : -38);
        ctx.quadraticCurveTo(34, -56, 43, -46);
        ctx.lineTo(42, -22);
        ctx.quadraticCurveTo(36, -6, 27, -4);
      });
      oval(43, camel ? -49 : -38, 11, 7, light);
      oval(51, camel ? -46 : -35, 7, 4.5, '#9f8767');
      oval(47, camel ? -51 : -40, 1.3, 1.3, '#2d3c32');
      shaped(hide, () => {
        const y = camel ? -52 : -41;
        ctx.moveTo(38, y);
        ctx.quadraticCurveTo(31, y - 16, 38, y - 13);
        ctx.lineTo(43, y);
      });
      if (!camel) {
        line(
          [
            [31, -39],
            [28, -29],
            [26, -19],
          ],
          '#66513b',
          5,
        );
        shaped('#62523e', () => {
          ctx.moveTo(-27, -18);
          ctx.quadraticCurveTo(-38, -16, -32, 4);
          ctx.quadraticCurveTo(-28, 1, -28, -9);
        });
      }
      softPoly(
        [
          [-20, -25],
          [-12, -31],
          [18, -29],
          [26, -22],
          [14, -13],
          [-16, -15],
        ],
        '#7c6046',
        3,
      );
      line(
        [
          [-15, -24],
          [-10, 0],
          [15, 1],
          [22, -22],
        ],
        '#d0b784',
        2,
      );
      line(
        [
          [38, camel ? -46 : -36],
          [46, camel ? -41 : -30],
          [51, camel ? -44 : -33],
        ],
        '#d5bc88',
        1.6,
      );
    }
    function wagonHorse() {
      const valeRoute = region === 0 || (region === 1 && e.icon === '🐎');
      const bay = '#916848';
      shaped('#594236', () => {
        ctx.moveTo(-23, -14);
        ctx.quadraticCurveTo(-42, -12, -34, 14);
        ctx.quadraticCurveTo(-30, 4, -25, -2);
      });
      for (const [x, y, bend, color] of [
        [-17, -4, valeRoute ? 1 : -5, '#70503c'], [valeRoute ? 13 : 17, -5, 2, '#70503c'],
        [-23, 1, -6, bay], [23, -1, 2, bay],
      ]) {
        shaped(color, () => {
          ctx.moveTo(x - 5, y);
          ctx.lineTo(x + 5, y);
          ctx.quadraticCurveTo(x + bend + 3, y + 11, x + bend + 2, y + 16);
          ctx.lineTo(x + bend + 3, y + 25);
          ctx.lineTo(x + bend - 3, y + 25);
          ctx.lineTo(x + bend - 4, y + 13);
        });
        softRect(x + bend - 4, y + 23, 8, 5, '#433a32', 1);
      }
      shaped(bay, () => {
        ctx.moveTo(-28, -7);
        ctx.bezierCurveTo(-36, -26, -15, -28, 0, -24);
        ctx.quadraticCurveTo(14, -23, 24, -28);
        ctx.quadraticCurveTo(37, -22, 29, -5);
        ctx.quadraticCurveTo(15, 6, -21, 3);
      });
      shaped('#a77853', () => {
        ctx.moveTo(16, -8);
        ctx.quadraticCurveTo(17, -24, 32, -40);
        ctx.quadraticCurveTo(36, -44, 44, -36);
        ctx.quadraticCurveTo(39, -23, 31, -8);
        ctx.quadraticCurveTo(26, 0, 16, -8);
      });
      shaped('#513b32', () => {
        ctx.moveTo(13, -22);
        ctx.quadraticCurveTo(19, -39, 36, -44);
        ctx.lineTo(39, -36);
        ctx.quadraticCurveTo(28, -35, 20, -23);
      });
      if (valeRoute) softPoly([[39, -41], [43, -49], [44, -40]], '#8c5c3e', 0.8);
      shaped('#ab7b56', () => {
        ctx.moveTo(35, -41);
        ctx.lineTo(34, -50);
        ctx.quadraticCurveTo(39, -51, 40, -42);
        ctx.quadraticCurveTo(47, -42, 49, -38);
        ctx.lineTo(57, -30);
        ctx.quadraticCurveTo(57, -23, 49, -23);
        ctx.lineTo(39, -32);
        ctx.quadraticCurveTo(32, -35, 35, -41);
      });
      if (valeRoute) {
        line([[40, -40], [46, -36], [53, -30]], '#e4c195', 1.6);
        line([[-18, -20], [-12, -22], [-6, -21]], '#bb875c', 1.5);
        line([[-32, 5], [-33, -4], [-30, -9]], '#876045', 1.4);
        for (const x of [23, 27, 31])
          line([[x, -33 - (x - 23)], [x - 4, -26 - (x - 23)]], '#755340', 1);
      }
      oval(51, -27, 5, 3, '#725140');
      if (valeRoute) fillOval(54, -28, 1.2, 0.9, ink);
      oval(43, -37, 1.3, 1.3, '#302b23');
      line([[37, -40], [41, -31], [51, -27], [53, -33]], '#5e4132', 2);
      oval(49, -29, 1.3, 1.3, '#c5a26c');
    }
    // The bed, tilt hoops and both axles share one depth vector. Wheel
    // centres follow the same ground line even with smaller steering wheels.
    function valeCarriage() {
      const depthX = 11,
        depthY = -8,
        ground = 24;
      const axles = [
        [-46, 14],
        [-2, 12],
      ];
      const rim = (x, y, r, far) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(0.97, 1);
        oval(1.4, -0.6, r, r, '#514332');
        oval(0, 0, r, r, far ? '#503e30' : '#ad7946');
        oval(0, 0, r - 2, r - 2, far ? '#3e392e' : '#4b4032');
        for (let i = 0; i < 5; i++) {
          const angle = (Math.PI * i) / 5;
          const x1 = (r - 2.4) * Math.cos(angle),
            y1 = (r - 2.4) * Math.sin(angle);
          line(
            [
              [-x1, -y1],
              [x1, y1],
            ],
            far ? '#66513b' : '#c29154',
            1.5,
          );
        }
        oval(0, 0, 3.4, 3.4, far ? '#796142' : '#d8ab68');
        oval(0, 0, 1.65, 1.65, '#555043');
        ctx.restore();
      };
      for (const [x, r] of axles) {
        fillOval(x, ground, r, 1.7, '#243420', 0.36);
        fillOval(x + depthX, ground + depthY, r, 1.7, '#243420', 0.26);
        rim(x + depthX, ground - r + depthY, r, true);
        timber([x, ground - r], [x + depthX, ground - r + depthY], 3, '#513c2c');
      }
      // Sills, sprung undercarriage and raised floor.
      timber([-61, 2], [10, 2], 4, '#654630');
      for (const [x, r] of axles) {
        timber([x, ground - r], [x, 1], 5, '#725039');
        line(
          [
            [x - 10, 2],
            [x, 6],
            [x + 10, 2],
          ],
          '#433a2f',
          2.6,
        );
      }
      softPoly(
        [
          [-63, -18],
          [7, -18],
          [18, -26],
          [-52, -26],
        ],
        '#674b34',
        1,
      );
      // One continuous linen cover. The end bow lands on both top rails.
      shaped('#d8c192', () => {
        ctx.moveTo(-63, -18);
        ctx.bezierCurveTo(-65, -40, -59, -55, -46, -55);
        ctx.lineTo(13, -55);
        ctx.bezierCurveTo(3, -52, 1, -33, 1, -18);
        ctx.closePath();
      });
      ctx.fillStyle = '#b99b6b';
      ctx.beginPath();
      ctx.moveTo(-62, -19);
      ctx.lineTo(-62, -28);
      ctx.quadraticCurveTo(-32, -23, 1, -29);
      ctx.lineTo(1, -19);
      ctx.fill();
      for (const x of [-60, -44, -28, -12]) {
        ctx.beginPath();
        ctx.moveTo(x, -18);
        ctx.bezierCurveTo(x - 1, -34, x + 3, -51, x + 13, -54);
        ctx.strokeStyle = '#92764e';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 1.4, -22);
        ctx.quadraticCurveTo(x + 2, -41, x + 9, -49);
        ctx.strokeStyle = '#efdbac';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      shaped('#44362a', () => {
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(-1, -40, 4, -55, 13, -55);
        ctx.bezierCurveTo(19, -55, 20, -38, 18, -26);
      });
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(-1, -40, 4, -55, 13, -55);
      ctx.bezierCurveTo(19, -55, 20, -38, 18, -26);
      ctx.strokeStyle = '#f1d8a3';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Cargo sits behind the lip of the front board.
      softRect(4, -32, 12, 13, '#996733', 1);
      line(
        [
          [5, -31],
          [15, -31],
          [15, -21],
        ],
        '#c49861',
        1.3,
      );
      line(
        [
          [5, -22],
          [14, -30],
        ],
        '#dfb674',
        1.5,
      );
      boards(-63, -18, 70, 18, '#a46d40', true);
      softPoly(
        [
          [7, -18],
          [18, -26],
          [18, -8],
          [7, 0],
        ],
        '#76482e',
        1,
      );
      for (const y of [-12, -6])
        line(
          [
            [8, y],
            [17, y - 7],
          ],
          '#513722',
          1,
        );
      timber([-63, -18], [7, -18], 2.4, '#bb925a');
      timber([7, -18], [18, -26], 2.4, '#b28a57');
      for (const x of [-60, -44, -28, -12, 5]) {
        timber([x, -18], [x, 0], 2, '#755031');
        oval(x, -15, 0.9, 0.9, '#e2b877');
        line(
          [
            [x - 1, -21],
            [x + 1, -17],
          ],
          '#f2dfb8',
          1.2,
        );
      }
      oval(16, -19.5, 1.6, 1.6, '#c9a370');
      for (const [x, r] of axles) rim(x, ground - r, r, false);
      craftAt(-60, 1, 0.4, () => lantern(0, -20));
    }
    function craftedTransport() {
      if (e.icon === '🐉' || /Dragon/.test(e.name || '')) {
        dragon('#8b9980');
        shaped('#795a42', () => {
          ctx.moveTo(-17, -23);
          ctx.quadraticCurveTo(-9, -39, 1, -29);
          ctx.quadraticCurveTo(10, -23, 17, -31);
          ctx.lineTo(22, -23);
          ctx.lineTo(12, -14);
          ctx.quadraticCurveTo(-6, -10, -17, -23);
        });
        line(
          [
            [-12, -22],
            [0, -17],
            [15, -22],
          ],
          '#d2b885',
          1.2,
        );
        for (const x of [-18, 18]) {
          softRect(x - 5, -14, 10, 15, '#8d6e4a', 2);
          line(
            [
              [x, -13],
              [x, -1],
            ],
            '#c6b18a',
            1.3,
          );
        }
        line(
          [
            [-12, -14],
            [0, -5],
            [15, -14],
          ],
          '#c4ac7e',
          2,
        );
        return;
      }
      if (e.icon === '⛵') {
        // Same 1.5x frame as the selected ferry sprite. Each fitting is
        // measured along the same deck, from the near gunwale to the far one.
        ctx.scale(1.5, 1.5);
        const deck = (x, t = 0, h = 0) => [x + 12 * t, x * 0.145 + 5 - 14 * t - h];
        function hull(t, wood) {
          const p = (x, h) => deck(x, t, h);
          shaped(wood, () => {
            ctx.moveTo(...p(-53, 6));
            ctx.quadraticCurveTo(...p(0, -4), ...p(54, 11));
            ctx.quadraticCurveTo(...p(48, -9), ...p(22, -10));
            ctx.quadraticCurveTo(...p(-45, -13), ...p(-53, 6));
          });
          for (let [h, c, w] of [
            [3, ink, 4],
            [3, '#587874', 2.6],
            [0, '#694c34', 0.8],
          ]) {
            ctx.beginPath();
            ctx.moveTo(...p(-49, h));
            ctx.quadraticCurveTo(...p(4, h - 10), ...p(50, h + 4));
            ctx.strokeStyle = c;
            ctx.lineWidth = w;
            ctx.stroke();
          }
        }
        hull(1, '#6c5439');
        poly([deck(-46, 0), deck(-46, 1), deck(44, 1), deck(44, 0)], '#b69a6c');
        for (let x = -42; x < 44; x += 6) line([deck(x, 0), deck(x, 1)], '#7a6145', 0.7);
        for (let x of [-27, -10, 7, 24]) timber(deck(x, 1), deck(x, 1, 20), 2.4, '#6b5036');
        for (let x of [-24, 0]) {
          for (let i of [1, 17]) timber(deck(x + i, 0.34), deck(x + i, 0.34, 4), 2.5);
          poly([deck(x, 0.29, 4), deck(x + 18, 0.29, 4), deck(x + 18, 0.29, 1), deck(x, 0.29, 1)], '#64543e');
          poly([deck(x, 0.29, 4), deck(x + 18, 0.29, 4), deck(x + 18, 0.71, 4), deck(x, 0.71, 4)], '#72817a');
          poly([deck(x, 0.71, 4), deck(x + 18, 0.71, 4), deck(x + 18, 0.71, 10), deck(x, 0.71, 10)], '#866745');
        }
        hull(0, '#95714a');
        const arch = (x, t) => deck(x, t, 16 + 12 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)));
        const ribs = Array.from({ length: 17 }, (_, i) => i / 16);
        poly(
          [
            ...ribs.slice(0, 11).map((t) => arch(-28, t)),
            ...ribs
              .slice(0, 11)
              .reverse()
              .map((t) => arch(25, t)),
          ],
          '#b6a06a',
        );
        for (let i = 1; i < 10; i++)
          line([arch(-28, i / 16), arch(25, i / 16)], i % 2 ? '#dfc78b' : '#907545', 0.65);
        for (let x = -26; x < 24; x += 3)
          line(
            ribs.slice(0, 11).map((t) => arch(x, t)),
            '#5c462837',
            0.65,
          );
        for (let x of [-28, -10, 8, 25]) {
          timber(deck(x, 0), arch(x, 0), 2.8, '#78573a');
          for (let [color, w] of [
            [ink, 2.8],
            ['#806044', 1.6],
          ])
            line(
              ribs.slice(0, x === 25 ? 17 : 11).map((t) => arch(x, t)),
              color,
              w,
            );
          for (let z of [1, 3, 14, 16]) line([deck(x - 1.7, 0, z), deck(x + 1.7, 0, z)], '#d7bf87', 1);
        }
        timber(deck(-29, 0, 6), deck(26, 0, 6), 1.5, '#85683f');
        for (let x of [-31, 2, 37]) {
          const [a, b] = deck(x, 0);
          line(
            [
              [a, b - 5],
              [a, b + 1],
            ],
            '#d3bb85',
            1.5,
          );
          oval(a, b + 5, 2.8, 4.3, '#bea16a');
          for (let z of [4, 6])
            line(
              [
                [a - 2, b + z],
                [a + 2, b + z],
              ],
              '#8c7044',
              0.8,
            );
        }
        for (const t of [0, 1]) {
          const [a, b] = deck(41, t);
          timber([a, b], [a, b - 14], 2.2, '#765637');
          line(
            [
              [a, b - 13],
              [a + 5, b - 13],
              [a + 5, b - 11],
            ],
            ink,
            1.2,
          );
          softRect(a + 2.6, b - 11, 5, 7, '#504431', 0.8);
          fillOval(a + 5, b - 7.5, 1.4, 2.5, '#ffe19a');
        }
        const [fx, fy] = deck(-43, 0.32);
        art_detail.pilot(ctx,fx,fy);
        return;
      }
      if (e.icon === '🐫') return packCamel();
      if (region === 0 || (region === 1 && e.icon === '🐎')) {
        fillOval(58, 20, 29, 3, '#243420', 0.35);
        timber([16, -8], [57, -5], 2.6, '#7c593c');
        valeCarriage();
        if (e.id === 'mason-coach') {
          // Fitted velvet over the ordinary wagon hoops, brass braid and a malachite clasp.
          shaped('#493457', () => {
            ctx.moveTo(-63,-18); ctx.bezierCurveTo(-65,-40,-59,-55,-46,-55);
            ctx.lineTo(13,-55); ctx.bezierCurveTo(3,-52,1,-33,1,-18); ctx.closePath();
          });
          line([[-61,-20],[-1,-20]],'#efc474',3);
          line([[-47,-54],[9,-54]],'#ffdc8e',2);
          for (const x of [-60,-31]) {
            ctx.beginPath(); ctx.moveTo(x,-39); ctx.quadraticCurveTo(x+13,-20,x+30,-39);
            ctx.strokeStyle='#e7b45b'; ctx.lineWidth=2; ctx.stroke();
          }
          oval(-30,-38,7,8,'#ebbf66'); oval(-30,-38,5,6,'#16796c');
          oval(-32,-40,1.7,2,'#adf6de');
        }

        if (region === 0 && e.id === 'outbound') {
          // A bound bolt of cloth beside the rear luggage.
          softRect(-85, 10, 22, 12, '#7d5037', 1.3);
          softRect(-84, 12, 20, 2, '#c7935c');
          softRect(-88, 4, 25, 8, '#723663', 1);
          softRect(-87, 5, 23, 2, '#d888ad');
          for (const x of [-82, -69]) softRect(x, 4, 2.5, 8, '#f2c96a');
          oval(-63, 8, 3, 4, '#eeb5ce');
          oval(-63, 8, 1.5, 2, '#662c58');
        }
        craftAt(57, -3, 0.84, wagonHorse);
        // Fitted breeching, saddle pad and collar transfer the pull to both shafts.
        line([[37, -19], [39, -8], [46, -3], [62, -4], [75, -13]], '#4b3327', 2);
        line([[53, -23], [54, -2]], '#473730', 3);
        line([[53, -22], [54, -3]], '#bf9361', 0.8);
        line([[70, -23], [77, -13], [72, -5]], '#44342e', 4);
        line([[70, -23], [77, -13], [72, -5]], '#c09260', 1.3);
        timber([6, -3], [71, 0], 2.5, '#9d754a');
        line([[69, 0], [76, -12]], '#48382c', 2);
        for (const [x, y] of [[76, -12], [54, -5], [40, -8]]) oval(x, y, 1.5, 1.5, '#dbb478');
        line([[16, -19], [38, -16], [62, -21], [98, -27]], '#50372a', 1.5);
        line([[16, -20], [38, -17], [62, -22], [98, -28]], '#c4a375', 0.6);
        return;
      }
      // Timber underframe, rear axle and smaller steering wheels.
      timber([-52, 6], [13, 2], 5, '#634e38');
      wheel(-42, 5, 11);
      wheel(9, 2, 8);
      wheel(-47, 13, 13);
      wheel(-5, 11, 10);
      boards(-60, -14, 69, 17, '#94663e', true);
      softPoly([[-60, -14], [-51, -20], [16, -20], [9, -14]], '#b58c5b', 1);
      softPoly([[9, -14], [16, -20], [16, -4], [9, 3]], '#725339', 1);
      for (const x of [-55, -38, -21, 3]) {
        timber([x, -15], [x, 2], 2, '#70533a');
        oval(x, -11, 0.9, 0.9, '#c4ad79');
      }
      // The long canvas flank and the front hoop are separate planes.
      shaped('#b4a078', () => {
        ctx.moveTo(-60, -15);
        ctx.bezierCurveTo(-64, -27, -60, -42, -51, -46);
        ctx.lineTo(0, -51);
        ctx.quadraticCurveTo(7, -40, -3, -20);
        ctx.lineTo(-58, -15);
      });
      shaped('#d8c59a', () => {
        ctx.moveTo(-52, -46);
        ctx.bezierCurveTo(-46, -53, -40, -53, -32, -53);
        ctx.lineTo(16, -58);
        ctx.quadraticCurveTo(8, -56, 0, -51);
        ctx.lineTo(-52, -46);
      });
      shaped('#504538', () => {
        ctx.moveTo(-3, -20);
        ctx.bezierCurveTo(-6, -34, -4, -50, 9, -55);
        ctx.bezierCurveTo(21, -62, 29, -43, 23, -24);
        ctx.lineTo(-3, -20);
      });
      for (const x of [-56, -39, -22]) {
        line([[x + 5, -44 - (x + 56) * 0.1], [x, -34], [x - 1, -17 - (x + 56) * 0.1]],
          '#8b785b', 1);
        line([[x - 1, -17 - (x + 56) * 0.1], [x + 3, -11]], '#dfcc9e', 1.3);
      }
      ctx.beginPath();
      ctx.moveTo(-3, -20);
      ctx.bezierCurveTo(-6, -34, -4, -50, 9, -55);
      ctx.bezierCurveTo(21, -62, 29, -43, 23, -24);
      ctx.strokeStyle = '#d8c49b';
      ctx.lineWidth = 2.3;
      ctx.stroke();
      sack(5, -23, 0.54, '#b49a71');
      craftAt(14, -25, 0.45, () => crateBody(0, 0));
      timber([8, -14], [25, -16], 3.5, '#a77f51');
      // Shaft, breast collar and traces connect the horse to the underframe.
      timber([10, -3], [57, 0], 2.6, '#7c593c');
      craftAt(56, -1, 0.74, wagonHorse);
      shaped('#5b4032', () => {
        ctx.moveTo(77, -36);
        ctx.quadraticCurveTo(68, -29, 70, -13);
        ctx.lineTo(64, -17);
        ctx.quadraticCurveTo(66, -33, 77, -36);
      });
      timber([9, 3], [67, 7], 3, '#9d754a');
      line([[27, 1], [60, -1], [74, -13]], '#48382c', 2);
      line([[72, -18], [77, -11], [73, -4]], '#543c30', 3);
      oval(74, -10, 1.8, 1.8, '#ba9b66');
      line([[20, -19], [39, -15], [62, -18], [92, -22]], '#b29975', 1.2);
      craftAt(-58, 3, 0.4, () => lantern(0, -20));
    }

    function craftedDispatch() {
      if (e.structure === 'pack-camel') {
        packCamel();
        return true;
      }
      if (e.renderKind === 'prop') {
        if (region === 2 && e.id?.startsWith('stronghold-wolf-packhold-wall-')) {
          packRuins();
          return true;
        }
        if (region === 2 && e.structure === 'wolf-den') {
          nest(0, 5, 0.84);
          return true;
        }
        if (region === 2 && e.structure === 'mine-supports') {
          mineFrame();
          return true;
        }
        if ((region === 2 || region === 3) && e.structure === 'cart') {
          hillCart();
          return true;
        }
        if ((region === 2 || region === 3) && e.structure === 'watchpost') {
          hillWatch();
          return true;
        }
      }
      if (e.kind === 'bundle') {
        sack(-7, 5, 1.2, '#b5a17d');
        softRect(4, -12, 25, 25, '#aa8c65', 4);
        line(
          [
            [6, -10],
            [26, 11],
          ],
          '#d4c093',
          1.5,
        );
        line(
          [
            [25, -10],
            [7, 11],
          ],
          '#d4c093',
          1.5,
        );
        return true;
      }
      if (e.kind === 'throne') {
        craftedDecoration('dark-throne');
        return true;
      }
      if (e.kind === 'appointment') {
        blockwork(-18, -19, 36, 34, '#696577', 9);
        poly(
          [
            [-21, -22],
            [17, -22],
            [23, -16],
            [-21, -16],
          ],
          '#bca373',
        );
        softRect(-10, -15, 20, 17, '#a3a899', 1);
        line(
          [
            [-7, -10],
            [7, -10],
          ],
          '#5b6a61',
          1,
        );
        poly(
          [
            [0, -27],
            [5, -22],
            [0, -17],
            [-5, -22],
          ],
          '#ad8fb5',
        );
        return true;
      }
      if (e.kind === 'fountain') {
        rimBowl(0, 5, 28, '#9fae9f', '#78a79b');
        blockwork(-6, -24, 12, 26, '#9fafa0', 8);
        rimBowl(0, -25, 15, '#becbb4', '#80ac9b');
        ctx.strokeStyle = '#b8dfc6';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.bezierCurveTo(-8, -45, 7, -45, 4, -26);
        ctx.stroke();
        for (const x of [-11, 11])
          line(
            [
              [x, -24],
              [x * 0.9, 3],
            ],
            '#a2cdbb',
            1.3,
          );
        for (const y of [3, 6])
          line(
            [
              [-18, y],
              [0, y + 1],
              [19, y],
            ],
            '#c0d7b9',
            0.9,
          );
        return true;
      }
      return false;
    }

    function workDetails(role) {
      craftedWork(role);
    }
    const type = e.renderKind;
    if (craftedDispatch()) {
      // Explicit furniture and interaction artwork owns this body.
    } else if (type === 'prop') {
      if (['vale-working-mill', 'fruit-cellar'].includes(e.structure)) decoration(e.structure);
      else if (e.treasuryBoss) decoration(e.structure);
      else if (e.decorative || e.crownPublicMinistry || e.crownUtility) decoration(e.structure);
      else if (/^(vale-|march-|highland-|frontier-|crown-)/.test(e.structure || '')) {
        settlementBuilding(e.structure);
      } else if (e.structure === 'fence') {
        craftedFence();
      } else if (e.structure === 'house' || e.structure === 'workshop') {
        building(e.structure);
      } else if (['stonewall', 'stockade', 'palisade'].includes(e.structure)) {
        craftedDefense();
      } else if (e.structure === 'pillar') {
        if (e.householdPartition) {
          // Side-dungeon alcoves share stable, nonblocking pillar geometry,
          // but material, wear and surface repair reveal who uses them now.
          const finishes = {
            cellar: ['#8d7965', '#bba185', '#57493d', '#725e4e'],
            flooded: ['#6c8882', '#9cb3a6', '#405f5b', '#58756f'],
            keep: ['#828378', '#b5b4a3', '#50534c', '#66685e'],
            shrine: ['#816b62', '#b49a87', '#58433c', '#71574d'],
            foundry: ['#5b555c', '#858087', '#34323c', '#48434a'],
          };
          const finish = finishes[e.householdPartition] || finishes.keep;
          softPoly(
            [
              [-23, 11],
              [-22, -18],
              [-8, -28],
              [14, -23],
              [22, -6],
              [22, 14],
            ],
            finish[0],
            5,
          );
          softPoly(
            [
              [-20, -18],
              [-8, -28],
              [14, -23],
              [7, -12],
            ],
            finish[1],
            4,
          );
          line(
            [
              [-12, -12],
              [-10, 6],
              [9, 10],
            ],
            finish[2],
            1.5,
          );
          // A single old seam or use-mark; keep the silhouette clean at 150%.
          if (e.householdPartition === 'cellar')
            line(
              [
                [-13, -6],
                [0, -4],
                [12, -6],
              ],
              '#c6a07a',
              1.2,
            );
          else if (e.householdPartition === 'flooded')
            line(
              [
                [-14, 4],
                [0, 6],
                [13, 3],
              ],
              '#95ada2',
              1.5,
            );
          else if (e.householdPartition === 'keep')
            line(
              [
                [-13, -7],
                [1, -5],
                [14, -6],
              ],
              '#444c49',
              1.3,
            );
          else if (e.householdPartition === 'shrine')
            line(
              [
                [-11, -7],
                [-2, -2],
                [9, -3],
              ],
              '#cab49d',
              1.2,
            );
          else if (e.householdPartition === 'foundry')
            line(
              [
                [-14, -4],
                [12, -6],
              ],
              '#393740',
              2,
            );
          oval(0, 14, 26, 5, finish[3]);
        } else {
          rect(-13, -44, 26, 58, '#9ca49a');
          poly(
            [
              [13, -44],
              [18, -47],
              [18, 10],
              [13, 14],
            ],
            '#748779',
          );
          line(
            [
              [-10, -43],
              [-10, 10],
            ],
            '#c2cab3',
            1.3,
          );
          rect(-18, -48, 36, 8, '#bac0ad');
          rect(-18, 10, 36, 8, '#8a9488');
          for (const x of [-7, 0, 7])
            line(
              [
                [x, -39],
                [x, 6],
              ],
              '#747f75',
              1,
            );
        }
      } else if (e.icon === '🪨') {
        wildProp();
      } else wildProp();
    } else if (type === 'node') {
      craftedNode();
    } else if (e.kind === 'cage') {
      captiveScene();
    } else if (type === 'building' || ['rest', 'supplier', 'recruiter', 'quests'].includes(e.kind))
      building(type === 'building' ? 'barracks' : e.kind);
    else if (e.kind === 'cage' && e.workstation === 'equipment-repair') {
      rect(-34, 4, 68, 13, '#71695b');
      poly(
        [
          [-26, 4],
          [-22, -8],
          [-7, -8],
          [-3, 4],
        ],
        steel,
      );
      line(
        [
          [13, 2],
          [27, -11],
        ],
        '#71695b',
        4,
      );
      rect(22, -16, 12, 7, steel);
      if (!rescued) specialist({ ...e, kind: 'smith' });
      // A sealed restraint sits beside the tools; the rescue gate remains authoritative.
      if (!rescued) {
        rect(28, -4, 7, 8, gold);
        line(
          [
            [30, 5],
            [37, 12],
          ],
          steel,
          2,
        );
      }
    } else if (e.kind === 'critical-codex') {
      // An authored collectible book, not a humanoid NPC. Keep its existing
      // interactable identity so historical v4 room instances still work.
      ctx.save();
      if(e.id==='critical-codex-side-march-watchhouse'){
        ctx.translate(0,-31);ctx.scale(.85,.85);
      }
      ctx.rotate(-0.14);
      softPoly(
        [
          [-25, -11],
          [1, -14],
          [26, -9],
          [26, 10],
          [1, 8],
          [-25, 11],
        ],
        '#4b322b',
        1.2,
      );
      softPoly(
        [
          [-22, -11],
          [-1, -13],
          [-1, 6],
          [-22, 8],
        ],
        '#e6d6ae',
        1,
      );
      softPoly(
        [
          [1, -13],
          [23, -10],
          [23, 8],
          [1, 6],
        ],
        '#d5c296',
        1,
      );
      line(
        [
          [0, -13],
          [0, 8],
        ],
        '#7b624b',
        2,
      );
      for (const y of [-7, -3, 1]) {
        line(
          [
            [-18, y],
            [-5, y - 1],
          ],
          '#917a5b',
          0.9,
        );
        line(
          [
            [5, y - 1],
            [19, y],
          ],
          '#917a5b',
          0.9,
        );
      }
      ctx.restore();
    } else if (e.kind === 'patrol-report') {
      fieldFigure('observer');
    } else if (e.presentation === 'scout-tracks') {
      ctx.save();
      // Impressions lie in the isometric ground plane, not upright little feet.
      ctx.transform(0.76, 0.27, -0.76, 0.27, 0, 0);
      ctx.rotate(e.angle || 0);
      ctx.scale(0.75, 0.75);
      ctx.globalAlpha *= 0.48;
      for (const [x, y] of [
        [-12, -6],
        [0, 6],
        [12, -6],
      ]) {
        fillOval(x, y, 5, 3, '#786b54');
        for (const dy of [-4, 0, 4]) fillOval(x + 5, y + dy, 1.7, 1.5, '#74674f');
      }
      ctx.restore();
    } else if (e.kind === 'cage' && e.presentation === 'mobile-forge') {
      if (!rescued) {
        ctx.save();
        ctx.translate(34, 6);
        rect(-20, -15, 40, 20, '#66544a');
        rect(-17, -19, 34, 6, '#a7967b');
        oval(-13, 8, 7, 7, '#302c2b');
        oval(13, 8, 7, 7, '#302c2b');
        rect(-12, -11, 24, 10, '#44352f');
        oval(0, -7, 9, 4, '#de7e3a');
        rect(-6, -31, 16, 7, '#5e6870');
        rect(-2, -24, 6, 5, '#444d54');
        ctx.restore();
        specialist({ ...e, kind: 'smith' });
      }
    } else if (e.kind === 'cage' && e.presentation === 'mobile-captive') {
      if (!rescued) {
        specialist({ ...e, kind: 'teacher' });
        rect(10, -17, 9, 13, '#c9b78e');
        line(
          [
            [12, -14],
            [17, -14],
          ],
          '#726044',
          1,
        );
        line(
          [
            [12, -10],
            [17, -10],
          ],
          '#726044',
          1,
        );
      }
    } else if (e.kind === 'cage' && e.presentation === 'workstation') {
      // A secured worker can remain mechanically a captive without being drawn behind cage bars.
      ctx.save();
      ctx.translate(28, 0);
      decoration(e.workKind === 'alchemist' ? 'scribe-desk' : 'tool-rack');
      if (e.workKind === 'alchemist') workDetails('alchemy');
      ctx.restore();
      if (!rescued) specialist({ ...e, kind: e.workKind });
      if (!rescued) {
        rect(-28, -3, 7, 9, '#a39570');
        line(
          [
            [-24, -7],
            [-24, -3],
          ],
          '#c9bd93',
          3,
        );
      }
    } else if (e.kind === 'cage') {
      rect(-20, -35, 40, 49, '#746c58');
      rect(-17, -31, 34, 41, '#23302b');
      if (!rescued)
        specialist({
          ...e,
          kind: ['archive'].includes(e.family)
            ? 'alchemist'
            : ['thorn', 'mire', 'ridge', 'warlord', 'citadel'].includes(e.family)
              ? 'teacher'
              : 'smith',
        });
      for (const x of [-16, -8, 0, 8, 16])
        line(
          [
            [x, -32],
            [x, 12],
          ],
          '#b3afa0',
          3,
        );
      line(
        [
          [-20, -17],
          [20, -17],
        ],
        '#b3afa0',
      );
      if (rescued) {
        poly(
          [
            [18, -32],
            [32, -26],
            [32, 16],
            [18, 12],
          ],
          '#84887a',
        );
      } else rect(-3, -8, 7, 8, gold);
    } else if (e.kind === 'dungeon' && e.treasury) treasuryEntrance(e.treasuryBoss);
    else if (e.lockedOrchard || e.kind === 'dungeon' || e.kind === 'exit') gate(e.family);
    else if (e.kind === 'transport') {
      craftedTransport();
    } else if (e.kind === 'bundle') {
      rect(-15, -15, 30, 28, '#a78455');
      line(
        [
          [-15, -15],
          [15, 13],
        ],
        '#d0b079',
        3,
      );
      line(
        [
          [15, -15],
          [-15, 13],
        ],
        '#d0b079',
        3,
      );
    } else if (e.kind === 'appointment') {
      // Inhabited-dungeon command dais, visually separate from the boss altar.
      oval(0, 11, 23, 8, '#7d7280');
      rect(-16, -22, 32, 32, '#59516b');
      rect(-19, -26, 38, 7, '#bca26f');
      poly(
        [
          [-9, -28],
          [-12, -37],
          [0, -46],
          [12, -37],
          [9, -28],
        ],
        '#d8bd7d',
      );
      poly(
        [
          [0, -37],
          [5, -31],
          [0, -25],
          [-5, -31],
        ],
        '#b58cc2',
      );
    } else if (e.kind === 'dungeon-master') {
      appointedResident();
    } else if (e.kind === 'throne') {
      // Real interactable court furniture, distinctly different from an Ash
      // Citadel decoration; no collision, hitbox or new quest infrastructure.
      rect(-27, -32, 54, 44, '#343147');
      rect(-23, -48, 46, 20, '#51455f');
      poly(
        [
          [-26, -48],
          [-31, -62],
          [-12, -54],
          [0, -67],
          [12, -54],
          [31, -62],
          [26, -48],
        ],
        gold,
      );
      rect(-17, -27, 34, 31, '#68556c');
      poly(
        [
          [-9, -25],
          [0, -36],
          [9, -25],
          [0, -17],
        ],
        '#b48fbc',
      );
      for (const x of [-30, 22]) rect(x, -22, 8, 32, '#817286');
      rect(-25, 6, 50, 9, '#987850');
    } else if (e.kind === 'fountain') {
      oval(0, 5, 25, 10, '#9aa7a5');
      oval(0, 2, 20, 6, '#65999f');
      rect(-5, -24, 10, 26, '#adb6a9');
      oval(0, -23, 13, 5, '#bad1bd');
      line(
        [
          [0, -38],
          [0, -24],
        ],
        '#9ad7d4',
        3,
      );
    } else if (e.kind === 'mini') {
      rect(-24, -22, 48, 36, '#7e897f');
      rect(-12, -16, 24, 30, '#24372d');
      for (const x of [-24, 12]) rect(x, -37, 12, 50, '#9aa38e');
      rect(-29, -43, 22, 8, '#b4b99e');
      rect(7, -43, 22, 8, '#b4b99e');
    } else if (e.kind === 'landmark') {
      landmark();
    } else if (e.id === 'mason-guide') {
      ctx.scale(1.16,1.16);
      jeweledSkeleton(ctx, e);
    } else if (type === 'npc') {
      if (e.presentation === 'goblin-resident') goblinBody(false, false, false, true);
      else if (e.family && ['teacher', 'smith', 'alchemist'].includes(e.kind)) specialist(e);
      else {
        const smith = ['smith', 'alchemist'].includes(e.kind);
        humanoid(smith ? '#8b7770' : '#8b9c7b');
        face(
          0,
          -29,
          skin,
          1,
          false,
          e.kind === 'smith' ? 'amused' : e.kind === 'alchemist' ? 'bright' : 'warm',
        );
        coiffure(
          e.kind === 'alchemist' ? 'curls' : 'short',
          e.kind === 'smith' ? '#80543b' : '#554939',
        );
        if (e.kind === 'smith') beard('full', '#80543b');
        if (smith && e.kind === 'smith') {
          rect(-8, -15, 16, 19, '#675448');
          smithHammer(20);
          poly(
            [
              [19, 9],
              [38, 9],
              [32, 16],
              [22, 16],
            ],
            steel,
          );
        } else if (e.kind === 'alchemist') {
          rect(12, -16, 8, 4, '#bed3cb');
          oval(16, -6, 7, 9, '#789ba1');
          rect(-8, -37, 16, 5, '#c9d6ab');
        } else {
          line(
            [
              [17, -31],
              [17, 13],
            ],
            '#baa373',
            3,
          );
          oval(17, -33, 4, 4, '#c9d6ab');
          rect(-14, -10, 8, 14, '#cab483');
        }
        grip(15, -2);
        if (e.kind === 'alchemist') craftAt(16, -8, 0.65, () => bottle(0, 0, '#91b3aa'));
      }
    } else if (type === 'hero') {
      if (e.crowned) crownedHero(e.class || 'paladin');
      else hero(e.class || 'paladin');
    } else if (type === 'ally' && !e.charmOrigin) {
      const role = allyBodyKind(e);
      if (e.type === 'pet') bossPet(e.petFamily);
      else if (role === 'goblin-archer') goblinArcher();
      else if (e.type === 'soldier') fieldFigure('soldier');
      else human(role);
    } else if (e.type === 'boss' || e.captainProfile === 'supply-highlands') {
      // All boss forms use one renderer-owned contact treatment. Baking a
      // second ground oval into this body bypasses outdoor night attenuation.
      const bossScale =
        e.captainProfile === 'supply-highlands'
          ? 1
          : (e.family === 'darklord' ||
            e.family === 'cindermaw' ||
            e.family === 'mine' ||
            e.family === 'abyss'
              ? 1.36
              : 1.3) * (e.form === 'true' ? 1.14 : 1);
      ctx.scale(bossScale, bossScale);
      switch (e.captainProfile === 'supply-highlands' ? 'ridge' : e.family) {
        case 'thorn':
          wolf('#a08864', true);
          break;
        case 'mire':
          crocodile('#788966', true);
          break;
        case 'abyss':
          dragon();
          break;
        case 'crypt':
          drawLifebinder();
          break;
        case 'archive':
          spectralScholar();
          break;
        case 'ridge':
          mountainBody();
          break;
        case 'mine':
          softRect(-18, 0, 14, 20, '#77847f');
          softRect(5, 0, 14, 20, '#77847f');
          softPoly(
            [
              [-22, 5],
              [-25, -24],
              [-12, -35],
              [15, -34],
              [24, -19],
              [20, 6],
            ],
            '#929b8c',
          );
          softRect(-11, -50, 23, 21, '#a3ae9e');
          softRect(-8, -41, 5, 3, '#e0c785');
          softRect(5, -41, 5, 3, '#e0c785');
          softPoly(
            [
              [-7, -19],
              [0, -27],
              [9, -19],
              [0, -7],
            ],
            '#edc282',
          );
          softPoly(
            [
              [-25, -22],
              [-39, -15],
              [-36, 9],
              [-24, 7],
            ],
            '#7b8a82',
          );
          softPoly(
            [
              [24, -22],
              [38, -14],
              [37, 9],
              [25, 7],
            ],
            '#7b8a82',
          );
          line(
            [
              [-15, -29],
              [-5, -21],
              [-13, -5],
            ],
            '#596d67',
          );
          for (const side of [-1, 1]) {
            oval(side * 12, 3, 4, 4, '#4d695e');
            poly(
              [
                [side * 8, 5],
                [side * 18, 5],
                [side * 18, 16],
                [side * 12, 18],
              ],
              '#aab8a2',
            );
            line(
              [
                [side * 26, -13],
                [side * 33, -10],
                [side * 32, 4],
              ],
              '#b6c5b0',
              1.5,
            );
            for (const y of [1, 5])
              line(
                [
                  [side * 27, y],
                  [side * 34, y],
                ],
                '#4c6e60',
                1,
              );
          }
          poly(
            [
              [-21, -24],
              [-11, -32],
              [-8, -26],
              [-16, -17],
            ],
            '#bac6ac',
          );
          line(
            [
              [-10, -47],
              [8, -47],
            ],
            '#d0d4b7',
            1.4,
          );
          break;
        case 'warlord':
          orcBody('governor');
          break;
        case 'cindermaw':
          scorpionBody(true);
          break;
        case 'citadel':
          marshalVeyra();
          break;
        case 'darklord':
          crownedHero('paladin', true);
          shaped('#596274', () => {
            ctx.moveTo(-10, -31);
            ctx.lineTo(-10, -43);
            ctx.quadraticCurveTo(0, -55, 11, -43);
            ctx.lineTo(10, -31);
            ctx.lineTo(5, -35);
            ctx.lineTo(-5, -35);
          });
          line(
            [
              [-5, -33],
              [-2, -33],
            ],
            '#d8a896',
            1.5,
          );
          line(
            [
              [3, -33],
              [6, -33],
            ],
            '#d8a896',
            1.5,
          );
          royalCrown(-44);
          break;
        default:
          humanoid('#897773');
      }
      if (e.family === 'citadel') bossPolish(e.family, true);
      if (
        ![
          'thorn',
          'mire',
          'crypt',
          'archive',
          'ridge',
          'abyss',
          'cindermaw',
          'darklord',
          'citadel',
        ].includes(e.family) &&
        e.captainProfile !== 'supply-highlands'
      ) {
        bossFinish(e.family);
        bossPolish(e.family);
      }
    } else {
      if (e.captain || e.roomCaptain) {
        const s = e.visualScale || 1.18;
        ctx.scale(s, s);
      }
      if (e.captainProfile === 'vale-mason') jeweledSkeleton(ctx, e);
      else if (e.crownTroop && !e.mountedCrownRider) crownSoldier();
      else
        switch (e.species) {
          case 'skeleton':
            jeweledSkeleton(ctx, e);
            break;
          case 'wolf':
            if (e.mountedCrownRider) crownDirewolfRider(!!e.ranged);
            else
              wolf(
                !e.charmOrigin && region === 2
                  ? ['#7b5b43', '#b69a6d', '#a46543'][variant % 3]
                  : undefined,
              );
            break;
          case 'mireling':
            if (e.ranged) {
              crocodile('#687a61');
              line(
                [
                  [-20, -8],
                  [13, 7],
                ],
                '#8d7352',
                3,
              );
              rect(-4, -4, 10, 9, '#745d45');
              poly(
                [
                  [18, -10],
                  [28, -13],
                  [34, -7],
                  [27, -3],
                ],
                '#9a8660',
              );
            } else crocodile();
            break;
          case 'reedbeast':
            // Folded hind legs, webbed toes and a broad damp muzzle read as an amphibian.
            for (const side of [-1, 1]) {
              oval(side * 18, 6, 11, 7, '#738857');
              line(
                [
                  [side * 19, 3],
                  [side * 26, 10],
                  [side * 14, 13],
                ],
                '#9bab77',
                3,
              );
              for (const x of [13, 18, 23])
                line(
                  [
                    [side * 17, 11],
                    [side * x, 14],
                  ],
                  '#a7b888',
                  1.7,
                );
            }
            for (const side of [-1, 1]) {
              oval(side * 13, 4, 6, 8, '#8e9e69');
              line(
                [
                  [side * 12, 7],
                  [side * 17, 12],
                ],
                '#adba84',
                2.5,
              );
            }
            oval(0, -2, 19, 16, '#8d9c65');
            oval(0, 2, 12, 9, '#b1ba83');
            oval(0, -12, 19, 9, '#98a96e');
            for (const x of [-11, 11]) {
              oval(x, -17, 8, 7, '#a5b17a');
              oval(x, -18, 3, 3.5, '#34443c');
              fillOval(x - 1, -19, 1, 1.3, '#f5eaca');
            }
            line(
              [
                [-12, -7],
                [0, -4],
                [12, -7],
              ],
              '#526744',
              1.2,
            );
            for (const [x, y] of [
              [-9, -2],
              [9, 1],
              [-4, 5],
            ])
              oval(x, y, 1.7, 1.2, '#697e50');
            break;
          case 'ashbeast':
            scorpionBody();
            break;
          case 'goblin':
            goblinBody();
            break;
          case 'ogre':
            ogreBody(!!e.ranged);
            break;
          case 'archer':
            if (e.charmOrigin || region === 3) frontierRaider();
            else human('archer');
            break;
          case 'orc':
            orcBody(e.captainProfile === 'frontier-overseer' ? 'inspector' : 'soldier');
            break;
          case 'crownguard':
            crownSoldier();
            break;
          case 'wraith':
          case 'stalker':
          case 'summon': {
            const cloth = e.species === 'stalker' ? '#816a79' : '#6f9694';
            shaped(cloth, () => {
              ctx.moveTo(-10, -29);
              ctx.quadraticCurveTo(-4, -45, 3, -43);
              ctx.quadraticCurveTo(14, -35, 13, -21);
              ctx.lineTo(20, 9);
              ctx.quadraticCurveTo(13, 16, 7, 8);
              ctx.quadraticCurveTo(0, 17, -7, 9);
              ctx.quadraticCurveTo(-17, 18, -20, 10);
              ctx.lineTo(-12, -20);
            });
            oval(0, -27, 7, 9, '#2d4949');
            for (const x of [-3, 3])
              fillOval(x, -28, 1.1, 1.5, e.species === 'stalker' ? '#ddb0bc' : '#b8d9c3');
            line(
              [
                [-9, -26],
                [-5, -36],
                [1, -40],
                [8, -33],
                [11, -25],
              ],
              '#aec1ae',
              1.1,
            );
            for (const x of [-10, 8]) {
              ctx.strokeStyle = '#4c7372';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(x, -15);
              ctx.quadraticCurveTo(x - 4, 0, x + 2, 8);
              ctx.stroke();
            }
            line(
              [
                [10, -13],
                [18, -8],
                [21, -3],
              ],
              cloth,
              5,
            );
            oval(20, -3, 2.8, 3, '#b4c9b3');
            if (e.species === 'wraith') craftAt(24, 4, 0.5, () => lantern(0, -17));
            break;
          }
          default:
            humanoid('#919b81');
        }
      if (!e.crownTroop) enemyFinish();
      captainFinish();
    }
    if (e.hybrid && e.species === 'reedbeast') {
      oval(0, 0, 6, 3, '#628975');
      line(
        [
          [2, 1],
          [15, 5],
        ],
        '#c1a18e',
        2,
      );
    }
    if (e.rangedAim) {
      oval(0, -56, 5, 5, '#ead6a0');
    }
    if (e.form === 'true') {
      // Every TRUE boss shares a floating translucent status crown. The Dark
      // Lord also keeps his physical royal crown as part of his normal outfit.
      if (e.type !== 'boss') {
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.strokeStyle = '#e5c876';
        ctx.lineWidth = 1.5;
        for (const r of [23, 30]) {
          ctx.beginPath();
          ctx.ellipse(0, 11, r, r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (e.type === 'boss') {
        const [x, base] = {
          thorn: [18, -54],
          crypt: [0, -58],
          mire: [0, -32],
          archive: [0, -52],
          ridge: [0, -52],
          mine: [0, -56],
          warlord: [0, -52],
          abyss: [6, -62],
          citadel: [0, -62],
          cindermaw: [0, -59],
          darklord: [0, -62],
        }[e.family] || [0, -56];
        // Identical indicator design and scale, positioned above each anatomy.
        craftAt(x, base + 44 * 0.85, 0.85, () => spectralRoyalCrown());
      } else
        for (const x of [-11, 0, 11])
          fillOval(x, -47, e.type === 'boss' ? 1.4 : 0.9, 1.2, '#e8d9f1', 0.48);
    } else if (e.form === 'ringleader') {
      const military = ['orc', 'archer', 'crownguard'].includes(e.species);
      if (e.mountedCrownRider) {
        // Rank trim follows the elevated profile helmet, never the animal's chest.
        craftAt(0, -18.24, 1.14, () => {
          shaped('#9a6556', () => {
            ctx.moveTo(-5, -62);
            ctx.quadraticCurveTo(-7, -74, 2, -75);
            ctx.lineTo(6, -69);
            ctx.quadraticCurveTo(-1, -72, -1, -62);
          });
          line(
            [
              [-5, -57],
              [0, -60],
              [5, -59],
            ],
            '#e4c682',
            1.8,
          );
        });
      } else if (military) militaryRingleaderFinish();
      else {
        rect(-4, -47, 8, 8, gold);
        poly(
          [
            [-12, -40],
            [-15, -49],
            [-5, -45],
            [0, -53],
            [5, -45],
            [15, -49],
            [12, -40],
          ],
          gold,
        );
        for (const x of [-16, 16])
          line(
            [
              [x, -12],
              [x * 1.2, -24],
            ],
            '#d5b36e',
            2,
          );
        glint(0, -51, '#fff0b7', 1.5);
      }
      if (e.frenzy) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = '#ef8c63';
        ctx.lineWidth = 2.5;
        for (const r of [25, 32]) {
          ctx.beginPath();
          ctx.ellipse(0, 10, r, r * 0.27, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        for (const x of [-19, 19]) glint(x, -21, '#ff9f6b', 2);
      }
    }
    ctx.restore();
    frontierTreeShoots(ctx, e, p, region);
  }
  function unscaledHeight(e) {
    if (e.greenwoodNature === 'tree') return 140;
    if (e.greenwoodFacility === 'mill') return 160;
    if (e.greenwoodFacility === 'thorn-lodge') return 180;
    if (e.greenwoodFacility === 'thorn-rest-bay') return 105;
    if (e.greenwoodFacility?.startsWith('thorn-')) return 80;
    if (e.miningFacility) return 90;
    if (e.structure === 'frontier-patched-house' || e.structure === 'frontier-workshop') return 100;
    if (e.highlandsNature === 'tree') return 110;
    if (e.structure === 'crown-orrery') return 165;
    if (e.renderKind === 'prop' && e.structure === 'crown-ash-house' &&
        crownUpperResidenceIds.has(e.id)) return 94;
    if (e.structure === 'watchpost') return 95;
    if (e.structure === 'frontier-grain-silo') return 116;
    if (e.structure === 'frontier-civic-fountain') return 110;
    if (e.type === 'pet') return 58;
    if (e.mountedCrownRider) return 118 * mountedPatrolScale;
    if (e.type === 'boss') return e.form === 'true' ? 140 : 102;
    if (e.captain || e.roomCaptain) return 68;
    if (e.renderKind === 'building' && e.kind === 'barracks') return 88;
    if (
      e.renderKind === 'prop' &&
      [
        'crown-levy-yard',
        'crown-command-post',
        'ashbeast-roost-scene',
        'cindermaw-hoard-scene',
        'cindermaw-ash-den',
        'dreadmaw-vault-post',
        'crown-logistics-bay',
        'crown-fortress-checkpoint',
        'citadel-muster',
        'citadel-command',
        'citadel-ritual-array',
        'citadel-barracks-bay',
        'citadel-forge-bay',
        'citadel-boss-approach',
      ].includes(e.structure)
    )
      return 76;
    if ((e.renderKind === 'hero' && e.class === 'mage') || e.renderKind === 'prop') return 64;
    if (e.kind === 'transport') return e.icon === '🐉' ? 82 : e.icon === '⛵' ? 76 : 70;
    if (['dungeon', 'exit'].includes(e.kind)) return 64;
    return 54;
  }
  function height(e) {
    if (e.gardenAsset) return 110;
    const scale =
      featureScale(e) > 1 && Number.isFinite(e.visualScale) && e.visualScale > 0
        ? e.visualScale
        : 1;
    return unscaledHeight(e) * scale;
  }

  // Lore-driven recovery zones derive from the named Frontier scenery anchors.
  // Rendered ground is presentation only; no geometry or save changes.
  const frontierGroundProfiles = [
    ['old-siege-margin', 460, 340, 0.86, '105,128,78'],
    ['hamlet-approach', 455, 345, 0.85, '100,122,76'],
    ['burned-hamlet', 370, 330, 0.73, '118,124,80'],
    ['lower-recovered-slope', 500, 435, 0.85, '100,122,76'],
    ['western-woodland', 510, 515, 0.92, '91,123,78'],
    ['old-char', 565, 370, 0.61, '115,125,83'],
    ['repaired-supply-road', 405, 315, 0.47, '116,122,84'],
    ['bastion-outskirts', 365, 300, 0.35, '122,124,89'],
    ['ravine-safe-bank', 355, 300, 0.5, '111,124,89'],
    ['east-flank', 355, 575, 0.52, '108,122,85'],
    ['fortified-road', 370, 310, 0.36, '112,119,82'],
  ];
  const frontierGroundZones = frontierGroundProfiles
    .map(([name, rx, ry, strength, rgb]) => {
      const sites = R.frontierRecoveryScenes.filter((row) => row[3] === name);
      if (!sites.length) return null;
      const x = sites.reduce((sum, row) => sum + row[0], 0) / sites.length,
        y = sites.reduce((sum, row) => sum + row[1], 0) / sites.length;
      return { name, x, y, rx, ry, strength, rgb };
    })
    .filter(Boolean);
  // Retain the old field succession and add the inhabited southwest crossroads.
  frontierGroundZones.push({x:528,y:2762,rx:540,ry:450,strength:.86,rgb:'121,146,73'});
  // South of Cinder Hold, a recovering river terrace reaches inland along a shallow swale.
  frontierGroundZones.push(
    {x:1555,y:2800,rx:205,ry:464,strength:.78,rgb:"102,126,63"},
    {x:1640,y:3160,rx:276,ry:360,strength:.90,rgb:"114,140,72"},
    {x:1870,y:3115,rx:340,ry:195,strength:.80,rgb:"123,132,68"},
    {x:1790,y:2910,rx:236,ry:275,strength:.54,rgb:"128,126,67"}
  );
  // Extend the western woodland to the bank, leaving the channel floor bare.
  frontierGroundZones.push(
    {x:1120,y:2290,rx:325,ry:488,strength:.79,rgb:'93,122,64'},
    {x:1200,y:1780,rx:242,ry:550,strength:.55,rgb:'107,131,74'},
    {x:414,y:1610,rx:540,ry:482,strength:.51,rgb:'111,132,72'},
    {x:210,y:2180,rx:360,ry:748,strength:.62,rgb:'94,122,69'},
    {x:224,y:2980,rx:311,ry:545,strength:.61,rgb:'119,139,73'},
    // The supply road verge and cistern side of the roost retain scattered cover.
    {x:2415,y:172,rx:370,ry:225,strength:.65,rgb:'128,134,70'},
    {x:2050,y:1090,rx:548,ry:220,strength:.63,rgb:'119,132,69'},
    // Narrow strip between the two stone yards, draining toward the rain pools.
    {x:2280,y:2160,rx:180,ry:486,strength:.82,rgb:'107,133,68'},
    {x:2520,y:2230,rx:405,ry:210,strength:.72,rgb:'111,134,71'},
    {x:2980,y:1900,rx:374,ry:193,strength:.54,rgb:'119,136,73'},
    // A surviving verge along the southern edge of the flight yard.
    {x:2645,y:3340,rx:404,ry:184,strength:.68,rgb:'125,130,66'}
  );
  for (const pool of R.frontierRainPools) {
    frontierGroundZones.push({
      x:pool.x-42, y:pool.y, rx:pool.rx+164, ry:pool.ry+172,
      strength:.93, rgb:'96,132,71'
    });
  }
  function frontierGroundRecoveryAt(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
    // Slowly warped ellipse edges avoid stamped circles and tile boundaries.
    const a = x + 35 * Math.sin(y / 205 + x / 510),
      b = y + 28 * Math.cos(x / 225 - y / 480);
    let cover = 0;
    for (const z of frontierGroundZones) {
      const dx = (a - z.x) / z.rx,
        dy = (b - z.y) / z.ry,
        d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const t = 1 - d2;
      cover = Math.max(cover, z.strength * t * t * (3 - 2 * t));
    }
    // Recovery is a connected landscape, not individual circular patches.
    // Settled western country gradually yields to the active eastern front.
    const westernSoil = Math.max(0, Math.min(1, (1900 - a) / 1700));
    cover = Math.max(cover, westernSoil * (0.28 + 0.025 * Math.sin(y / 360 + x / 690)));
    // Neither the interior of the ravine nor its raw eroded banks recover.
    const [left, right] = R.channelBanks(3, y),
      distance = Math.max(left - x, x - right),
      bankFade = Math.max(0, Math.min(1, (distance - 25) / 140));
    return cover * bankFade;
  }
  const floorPalettes = [
    ['#294b36', '#31583e', '#203e30', '#95ad80'],
    ['#3e5544', '#4b614b', '#30483c', '#a2b48e'],
    ['#4a593b', '#74734b', '#3b4d36', '#c6b079'],
    ['#50413b', '#5d4b42', '#423732', '#b9987b'],
    ['#343644', '#414351', '#2c2f3c', '#a09b9e'],
  ];
  const dungeonFloors = {
    crypt: ['#453843', '#57414a', '#342b39', '#c9a16e'],
    archive: ['#30464a', '#3b5558', '#283d42', '#8fb6b4'],
    mine: ['#44433b', '#524f43', '#39382f', '#ada88c'],
    abyss: ['#44373b', '#544349', '#382f34', '#c09a89'],
    citadel: ['#3b414b', '#494f59', '#303640', '#abb3b5'],
    // Five inhabited side interiors use deliberately distinct local materials.
    // These palettes do not change collision, lighting or game-world state.
    'side-vale-cellars': ['#5b5144', '#665847', '#484139', '#c9ac7c'],
    'side-march-watchhouse': ['#455c5b', '#506765', '#384d4e', '#a6c1b6'],
    'side-highlands-signal': ['#68665b', '#767467', '#55534c', '#c4b99e'],
    'side-frontier-shrine': ['#594943', '#68554d', '#493b39', '#c3a08a'],
    'side-crown-foundry': ['#3e3b44', '#4a444b', '#302e36', '#9c8b83'],
  };
  const treasuryFloors = {
    'supply-vale': ['#514735', '#5e523c', '#433b2e', '#bca978'],
    'supply-march': ['#3f5149', '#4b6258', '#33443f', '#9fb69c'],
    'supply-highlands': ['#55534b', '#636056', '#46443e', '#b9ae91'],
    'supply-crown': ['#44404b', '#514b59', '#37343e', '#aa96b0'],
  };
  function groundDetail(ctx, p, seed, region, room, dungeonId, colors, worldX = 0, worldY = 0) {
    if (seed % 3 === 0) return;
    const dx = (seed % 35) - 17,
      dy = ((seed >>> 5) % 15) + 12,
      k = (seed >>> 9) % 8,
      x = p.x + dx,
      y = p.y + dy;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const line = (x1, y1, x2, y2, c, w = 1) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    const dot = (cx, cy, r, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    if (room || dungeonId) {
      // Worn material marks, not symbols or invented history. Each texture
      // follows a known use: cellar stone/wood, tidal masonry, dry signal
      // keep, maintained old shrine and working soot-darkened foundry.
      // The small marks sit under actors and hazard telegraphs on 80px tiles.
      if (String(dungeonId).startsWith('side-')) {
        ctx.globalAlpha = 0.68;
        if (dungeonId === 'side-vale-cellars') {
          if (k < 4) {
            line(x - 13, y - 2, x - 5, y - 4, '#c6a57a', 1.2);
            line(x - 4, y - 4, x + 11, y - 2, '#372e2b', 1);
          } else {
            dot(x - 3, y, 1.5, '#8c6a4c');
            dot(x + 5, y + 1, 1.1, '#c1a179');
          }
        } else if (dungeonId === 'side-march-watchhouse') {
          if (k < 5) {
            line(x - 12, y + 3, x - 4, y + 1, '#779790', 1);
            line(x - 4, y + 1, x + 6, y + 3, '#b0c5b4', 1);
            line(x + 7, y + 3, x + 13, y + 2, '#627f7a', 0.8);
          } else {
            dot(x - 6, y, 1.6, '#7c9991');
            dot(x + 4, y + 3, 1.2, '#9eb7ab');
          }
        } else if (dungeonId === 'side-highlands-signal') {
          if (k < 4) {
            line(x - 11, y + 4, x - 2, y, '#a39a80', 1.3);
            line(x - 2, y, x + 12, y + 1, '#44443e', 1.1);
          } else {
            dot(x - 5, y + 2, 1.5, '#a7a391');
            dot(x + 6, y - 1, 1.2, '#4f5246');
          }
        } else if (dungeonId === 'side-frontier-shrine') {
          if (k < 4) {
            line(x - 12, y + 3, x + 2, y, '#a68d75', 1.15);
            line(x + 2, y, x + 10, y + 2, '#443630', 0.9);
          } else {
            dot(x - 5, y + 1, 1.3, '#9b7868');
            dot(x + 5, y - 1, 1.1, '#bd9c89');
          }
        } else if (dungeonId === 'side-crown-foundry') {
          if (k < 5) {
            line(x - 12, y + 3, x - 2, y - 2, '#777078', 1.4);
            line(x - 2, y - 2, x + 9, y + 1, '#25252d', 1.2);
          } else {
            dot(x - 4, y, 1.5, '#a17e68');
            dot(x + 5, y + 2, 1.1, '#4b4145');
          }
        }
        ctx.restore();
        return;
      }
      if (dungeonId === 'supply-crown') {
        if (k < 3) {
          line(x - 10, y + 2, x - 2, y - 4, '#1f1d2455', 1.2);
          line(x - 2, y - 4, x + 6, y + 1, '#1f1d2455', 1.2);
          line(x + 6, y + 1, x + 11, y - 3, '#1f1d2455', 1.2);
        } else if (k === 3) {
          for (const [ox, oy] of [
            [-5, 1],
            [1, -2],
            [6, 2],
          ])
            dot(x + ox, y + oy, 1.7, '#8d758f88');
        } else if (k === 4) {
          line(x - 8, y + 2, x + 7, y - 1, '#5f4c46', 2);
          dot(x + 2, y - 3, 1.2, '#b87552');
        } else if (k === 5) {
          dot(x - 3, y, 2, '#4a454f');
          dot(x + 3, y + 1, 1.5, '#6f5f70');
        }
      } else {
        if (k < 3) {
          line(x - 9, y, x - 2, y - 3, '#171d1b55', 1);
          line(x - 2, y - 3, x + 5, y + 1, '#171d1b55', 1);
          line(x + 5, y + 1, x + 10, y - 2, '#171d1b55', 1);
        } else if (k === 3) {
          for (const [ox, oy] of [
            [-5, 1],
            [1, -2],
            [6, 2],
          ])
            dot(x + ox, y + oy, 1.7, '#b0a88b88');
        } else if (k === 4) {
          line(x - 7, y + 2, x + 6, y - 2, '#76654a', 2);
          line(x - 3, y - 2, x - 5, y - 6, '#a18c63', 1);
        } else if (k === 5) {
          dot(x - 3, y, 2, '#776b5f');
          dot(x + 2, y + 1, 1.5, '#a58e72');
        }
      }
      ctx.restore();
      return;
    }
    if (region === 0) {
      if (k < 3) {
        for (const ox of [-5, 0, 5])
          line(
            x + ox,
            y + 3,
            x + ox + (ox === 0 ? 1 : -Math.sign(ox) * 2),
            y - 5 - (seed % 3),
            '#91aa78',
            1.2,
          );
      } else if (k === 3) {
        line(x - 7, y + 2, x + 7, y - 3, '#8a6d49', 2);
        line(x - 2, y - 1, x - 5, y - 5, '#6f553d', 1);
      } else if (k === 4) {
        // Tiny dandelions replace the old beige, miniature-tree ground mark.
        // Stable tile variation keeps them organic and free to cache.
        const lean = seed % 2 ? 1.5 : -1,
          height = 9 + (seed % 3),
          headX = x - 3 + lean,
          headY = y + 5 - height;
        ctx.strokeStyle = '#90ad68';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x - 3, y + 5);
        ctx.quadraticCurveTo(x - 3 + lean * 0.35, y, headX, headY);
        ctx.stroke();
        for (const side of [-1, 1]) {
          ctx.fillStyle = side < 0 ? '#6f9452' : '#85a65c';
          ctx.beginPath();
          ctx.moveTo(x - 3, y + 5);
          ctx.lineTo(x - 3 + side * 6, y + 1);
          ctx.lineTo(x - 3 + side * 4, y + 4);
          ctx.lineTo(x - 3 + side * 7, y + 3);
          ctx.quadraticCurveTo(x + side * 3, y + 7, x - 3, y + 5);
          ctx.fill();
        }
        // Open filaments and little parachute tips, rather than a solid disc.
        const radius = 4.8 + (seed % 2) * 0.6;
        dot(headX, headY, radius * 0.8, '#f1eed914');
        for (let j = 0; j < 16; j++) {
          const angle = (j / 16) * Math.PI * 2 + (seed % 7) * 0.14,
            reach = radius * (0.78 + ((j * 7 + seed) % 5) * 0.055),
            dx = Math.cos(angle),
            dy = Math.sin(angle),
            px = headX + dx * reach,
            py = headY + dy * reach;
          line(headX, headY, px, py, '#dedfc16e', 0.4);
          // Separated little Y-shaped parachutes, no connected circular rim.
          for (const side of [-1, 1])
            line(
              px - dx * 0.55,
              py - dy * 0.55,
              px - dy * side * 0.42,
              py + dx * side * 0.42,
              '#f1eed9dd',
              0.5,
            );
        }
        dot(headX, headY + 0.3, 0.8, '#b9af7f');
      } else if (k === 5) {
        ctx.translate(x,y);
        GreenwoodLandscape.drawFlowers(ctx,worldX,worldY,true);
      } else {
        for (const [ox, oy] of [
          [-5, 1],
          [0, -1],
          [5, 2],
        ])
          dot(x + ox, y + oy, 1.5, '#7c8972');
      }
    } else if (region === 1) {
      if (k < 3) {
        for (const ox of [-6, -2, 3, 7])
          line(x + ox, y + 4, x + ox + (ox % 2), y - 7 - (seed % 4), '#76906f', 1.3);
      } else if (k === 3) {
        dot(x, y, 4, '#6f8f83');
        dot(x + 1, y - 1, 2.5, '#9bb7a5');
      } else if (k === 4) {
        line(x - 8, y + 2, x + 6, y - 3, '#7b6748', 2);
        dot(x + 7, y - 3, 1.5, '#b8b18b');
      } else {
        for (const [ox, oy] of [
          [-5, 1],
          [1, -1],
          [6, 2],
        ])
          dot(x + ox, y + oy, 1.4, '#708c83');
      }
    } else if (region === 2) {
      if (k < 2) {
        for (const ox of [-5, 0, 5]) line(x + ox, y + 3, x + ox + 2, y - 3, '#9eaa68', 1);
      } else if (k < 6) {
        for (let j = 0; j < 5; j++) {
          const lx = x + Math.sin(seed + j * 2.4) * 10,
            ly = y + (j % 3) * 2;
          ctx.fillStyle = ['#b18a46', '#a35b3b', '#c7ad62', '#78904d'][j % 4];
          ctx.beginPath();
          ctx.ellipse(lx, ly, 2.8, 1.2, j * 0.7, 0, Math.PI * 2);
          ctx.fill();
          line(lx - 2, ly + 1, lx + 2, ly - 1, '#63533b', 0.45);
        }
      } else {
        dot(x - 4, y, 1.5, '#a4a58a');
        dot(x + 3, y + 1, 1.8, '#75826b');
      }
    } else if (region === 3) {
      const recovery = frontierGroundRecoveryAt(worldX, worldY);
      // Uniform color washes erase the dusty grain that once came from T004.
      // Put weathered, sub-pixel ash/soil sediment back in world-seeded detail:
      // warm mineral flecks in war scars, cooler earth around regrowth.
      const settled = recovery > 0.23;
      for (let j = 0; j < 3; j++) {
        const shift = j * 7,
          nx = x + ((seed >>> shift) % 25) - 12,
          ny = y + ((seed >>> (shift + 3)) % 13) - 3;
        dot(
          nx,
          ny,
          0.8 + ((seed >>> (shift + 2)) % 3) * 0.32,
          settled ? ['#817b60', '#6d7056', '#9a8a6b'][j] : ['#8d7662', '#685d55', '#a08b72'][j],
        );
      }
      if (seed % 11 === 4)
        line(x - 10, y + 6, x - 2, y + 3, settled ? '#76765c99' : '#8b6d5899', 0.7);
      if (recovery > 0.16 && seed % 23 < recovery * 14) {
        // New pioneer stems appear among, not instead of, charcoal and grit.
        for (const offset of [-5, 0, 5]) {
          const height = 4 + ((seed + offset + 20) % 5);
          line(
            x + offset,
            y + 3,
            x + offset + (offset < 0 ? -2 : 2),
            y + 3 - height,
            offset ? '#87946e' : '#9aab7c',
            0.9,
          );
        }
        dot(x + 1, y + 1, 1.7, '#6c7958');
      } else if (k < 3) {
        line(x - 7, y + 3, x - 1, y - 6, '#72594b', 1.5);
        line(x - 1, y - 6, x + 5, y + 2, '#72594b', 1.5);
      } else if (k === 3) {
        for (const [ox, oy] of [
          [-5, 1],
          [0, -1],
          [5, 2],
        ])
          dot(x + ox, y + oy, 1.6, '#4d4c45');
      } else if (k === 4) {
        line(x - 8, y + 2, x + 8, y - 2, '#4f4138', 3);
        line(x - 2, y, x + 1, y - 5, '#9b6b4e', 1);
      } else if (k === 5) {
        dot(x, y, 2.2, '#b66f49');
        dot(x + 1, y - 1, 1, '#efad6e');
      } else {
        line(x - 5, y + 2, x + 6, y - 1, '#b8aa8a', 1.3);
        dot(x - 6, y + 2, 2, '#d2c7a9');
      }
    } else {
      if (k < 3) {
        for (const [ox, oy] of [
          [-6, 1],
          [0, -2],
          [6, 2],
        ]) {
          dot(x + ox, y + oy, 2, '#55515d');
          line(x + ox - 1, y + oy, x + ox + 2, y + oy - 3, '#8a7e96', 1);
        }
      } else if (k === 3) {
        ctx.fillStyle = '#8071a0';
        ctx.beginPath();
        ctx.moveTo(x - 4, y + 3);
        ctx.lineTo(x, y - 7);
        ctx.lineTo(x + 4, y + 3);
        ctx.closePath();
        ctx.fill();
        dot(x, y - 3, 1, '#d4bfe7');
      } else if (k === 4) {
        line(x - 7, y + 2, x + 7, y - 2, '#6f5a4e', 2);
        dot(x - 8, y + 2, 2, '#c4b79f');
      } else {
        for (const [ox, oy] of [
          [-5, 1],
          [1, -1],
          [6, 2],
        ])
          dot(x + ox, y + oy, 1.4, '#77717d');
      }
    }
    ctx.restore();
  }
  function floor(
    ctx,
    p,
    x,
    y,
    region = 0,
    room = false,
    dungeonId = '',
    blocked = false,
    materials = null,
  ) {
    const colors = room
      ? treasuryFloors[dungeonId] || ['#403d35', '#4d493e', '#343229', '#b6a98a']
      : dungeonFloors[dungeonId] || floorPalettes[region];
    const tileX = Math.floor(x / 80),
      tileY = Math.floor(y / 80),
      seed = (Math.imul(tileX + 19, 73856093) ^ Math.imul(tileY + 37, 19349663)) >>> 0;
    const outdoor = !room && !dungeonId;
    if (outdoor && region === 4 && !blocked && DarkCrownLandscape) {
      DarkCrownLandscape.paintTile(ctx, p, x, y);
      return;
    }
    let color = blocked
      ? '#737c70'
      : seed % 7 === 0
        ? colors[1]
        : seed % 11 === 0
          ? colors[2]
          : colors[0];
    if (outdoor) color = colors[0];
    if (outdoor && region === 0 && R.greenwoodLayout?.version === 2) color = '#4b6741';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 60.8, p.y + 21.6);
    ctx.lineTo(p.x, p.y + 43.2);
    ctx.lineTo(p.x - 60.8, p.y + 21.6);
    ctx.closePath();
    ctx.fill();
    if (outdoor) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    if (outdoor && region === 0 && !blocked) {
      // Stable low-contrast mineral/litter/grass grain lives in the existing
      // static ground cache. No projected image, noise per frame or collision.
      ctx.save();
      ctx.lineWidth = 0.8;
      const density = seed % 5;
      for (let j = 0; j < density; j++) {
        const h = Math.imul(seed ^ (j * 374761393), 668265263) >>> 0;
        const u = ((h & 255) / 255 - 0.5) * 60;
        const v = 10 + (((h >>> 8) & 255) / 255) * 21;
        ctx.strokeStyle = j % 3 === 0 ? '#a6aa6c30' : '#78955445';
        ctx.beginPath();
        ctx.moveTo(p.x + u, p.y + v);
        ctx.lineTo(p.x + u - 2, p.y + v - 2 - (h % 4));
        if (j % 2) ctx.lineTo(p.x + u + 1, p.y + v - 1);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (
      !blocked &&
      materials &&
      !(
        outdoor &&
        ([2, 3].includes(region) || (region === 0 && R.greenwoodLayout?.version === 2))
      ) &&
      dungeonId !== 'supply-highlands'
    ) {
      const regionName = ['vale', 'march', 'highlands', 'frontier', 'crown'][region];
      const key =
        'terrain:' +
        (outdoor ? 'ground:' + regionName : 'floor:' + (room ? 'supply-' + regionName : dungeonId));
      const projection = (q) => ({
        x: p.x + (q.x - x - (q.y - y)) * 0.76,
        y: p.y + (q.x - x + (q.y - y)) * 0.27,
      });
      materials.paint(ctx, key, projection, [
        { x, y },
        { x: x + 80, y },
        { x: x + 80, y: y + 80 },
        { x, y: y + 80 },
      ]);
    }
    if ((!materials || (outdoor && region === 3)) && !blocked) {
      ctx.save();
      ctx.globalAlpha = outdoor ? 0.055 : 0.035;
      ctx.fillStyle = colors[1];
      ctx.beginPath();
      ctx.moveTo(p.x - 29, p.y + 20);
      ctx.bezierCurveTo(p.x - 20, p.y + 10, p.x + 4, p.y + 14, p.x + 26, p.y + 19);
      ctx.quadraticCurveTo(p.x + 12, p.y + 28, p.x - 14, p.y + 27);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Slab joints belong to built interiors; natural ground has continuous material variation.
    if (!outdoor) {
      ctx.save();
      ctx.globalAlpha = blocked ? 0.055 : 0.035;
      ctx.fillStyle = colors[3] || '#d8d2aa';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 1);
      ctx.lineTo(p.x + 58, p.y + 21.6);
      ctx.lineTo(p.x, p.y + 25);
      ctx.lineTo(p.x - 58, p.y + 21.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#f0ead01a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x - 60.8, p.y + 21.6);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x + 60.8, p.y + 21.6);
      ctx.stroke();
      ctx.strokeStyle = '#08161145';
      ctx.beginPath();
      ctx.moveTo(p.x - 60.8, p.y + 21.6);
      ctx.lineTo(p.x, p.y + 43.2);
      ctx.lineTo(p.x + 60.8, p.y + 21.6);
      ctx.stroke();
      if (blocked && seed % 4 === 0) {
        ctx.strokeStyle = '#303a3566';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x - 14, p.y + 18);
        ctx.lineTo(p.x - 4, p.y + 14);
        ctx.lineTo(p.x + 5, p.y + 19);
        ctx.lineTo(p.x + 14, p.y + 15);
        ctx.stroke();
      }
    }
    if (!blocked && (!materials || String(dungeonId).startsWith('side-')))
      groundDetail(ctx, p, seed, region, room, dungeonId, colors, x + 40, y + 40);
  }
  // Culling uses logical viewport units, not backing-store pixels.
  function outsideScreen(points, viewport, margin = 0) {
    return (
      points.every((p) => p.x < -margin) ||
      points.every((p) => p.x > viewport.width + margin) ||
      points.every((p) => p.y < -margin) ||
      points.every((p) => p.y > viewport.height + margin)
    );
  }
  // World-anchored traces share the live terrain layer and stay beneath actors.
  const crownThermalVents = R.crownThermalWorksScenes.filter(([, , kind]) =>
    kind === 'geothermal-heat-intake',
  );
  function crownTerrainMotion(visible, line, time) {
    for (const [x, y] of crownThermalVents) {
      if (!visible({ x, y })) continue;
      const drift = Math.sin(time * 1.35 + x) * 4;
      for (let i = 0; i < 2; i++) {
        const offset = i * 9;
        line(
          { x: x - 19 + offset, y: y + 19 + offset },
          { x: x - 7 + offset + drift, y: y + 11 + offset + drift },
          '#dcad7c43',
          1,
        );
      }
    }
    // A short gust crosses only the exposed ground beside the communal roost.
    const gust = (time % 18) / 18;
    const origin = { x: 1665, y: 3240 };
    if (gust > 0.22 || !visible(origin)) return;
    const travel = gust * 290;
    const opacity = Math.round(Math.sin((gust / 0.22) * Math.PI) * 96)
      .toString(16)
      .padStart(2, '0');
    for (let i = 0; i < 4; i++) {
      const x = origin.x + travel + i * 9;
      const y = origin.y + i * 13 + Math.sin(time * 1.7 + i) * 5;
      line({ x, y }, { x: x + 5 + i, y: y - 1 }, '#c4b6ae' + opacity, 1);
    }
  }

  // World-space surfaces avoid losing narrow barriers between coarse tile samples.
  // The same moving highlights serve Canvas and the retained Pixi terrain.
  // All profiles use the collision banks as their zero. A positive offset
  // goes toward the channel centre on either side.
  // The deep channel remains solid. Graded gravel and shallow water are walkable.
  function frontierShore(y) {
    const [a,b]=R.channelBanks(3,y);
    const bend=12*Math.sin(y/111)+5*Math.cos(y/37);
    return [a-30-bend,b+33+11*Math.sin(y/89)+6*Math.cos(y/43)];
  }
  function rockyChannel(region, poly, line, visible) {
    const river = region === 2,
      b = R.barriers[region],
      end = b.bounds[3];
    const rows = [];
    for (let y = 0; ; y = Math.min(y + 12, end)) {
      const [lo, hi] = river ? R.channelBanks(region,y) : frontierShore(y);
      rows.push({ lo, hi, y });
      if (y === end) break;
    }
    const point = ({ lo, hi, y }, side, d) => ({ x: side < 0 ? lo + d : hi - d, y });
    const ribbon = (l, r, color, material = null) => poly(l.concat(r.slice().reverse()), color, material);
    const base = (side) => rows.map((p) => point(p, side, 0));
    ribbon(base(-1), base(1), river ? '#285d70' : '#234e61', null);
    if (river) {
      const core = (side) =>
        rows.map((p) => point(p, side, 14 + 5 * Math.cos(p.y / 57 + side) + 2 * Math.sin(p.y / 19)));
      ribbon(core(-1), core(1), '#346f7c');
    }
    if(!river){
      const strip=(f,amp)=>rows.map(({lo,hi,y})=>({x:lo+(hi-lo)*(f+amp*Math.sin(y/67)+.032*Math.cos(y/32)+.01*Math.sin(y/13)),y}))
      ribbon(strip(.21,.046),strip(.84,.034),'#327a84')
      ribbon(strip(.35,.066),strip(.73,.052),'#2f7183')
      ribbon(strip(.73,.052),strip(.87,.037),'#488782')
    }
    for (const side of [-1, 1]) {
      const layer = (offset) =>
        rows.map((p, j) => {
          const n =
            Math.sin(p.y / 43 + side * 6.8) * 0.53 +
            Math.sin(p.y / 17 + side * 2.6) * 0.31 +
            Math.cos(j * 2.2 + side) * 0.16;
          return point(p, side, offset(n, p));
        });
      const edge = base(side);
      const land = layer((n) => -14 - 7 * n),
        lip = layer((n) => -6 - 3 * n);
      ribbon(land, edge, river ? '#646c50' : '#606c43');
      ribbon(lip, edge, river ? '#969477' : '#9a895e');
      if (river) {
        ribbon(
          edge,
          layer((n) => 6 + 3 * n),
          side < 0 ? '#487d79' : '#528782',
        );
      } else {
        const deep=rows.map(p=>({x:R.channelBanks(3,p.y)[side<0?0:1],y:p.y}));
        ribbon(edge,deep,side<0?'#568b80':'#508179');
        ribbon(edge,layer(n=>10+4*n),'#879574');
        // Weathered shelves below the lip descend into the shallows.
        const toe = layer((n, p) => 9 + 3 * n + 2 * Math.sin(p.y / 74 + side));
        const shelf = layer((n) => 5 + 2 * n);
        ribbon(edge, toe, side < 0 ? '#50403a' : '#3a3130');
        ribbon(edge, shelf, side < 0 ? '#79604e' : '#584638');
        ribbon(
          edge,
          layer((n) => 3 + 1.7 * n),
          side < 0 ? '#b2936c' : '#79644c',
        );
      }
      for (
        let j = 0, y = 18 + (side + 1) * 14;
        y < end - 18;
        j++, y += 31 + ((j * 73 + side * 17 + 51) % 67)
      ) {
        if (b.gaps.some(([lo, hi]) => y >= lo - 24 && y <= hi + 24)) continue;
        const seed = Math.imul(j + side * 61, 2654435761) >>> 0;
        const at = (d, t) => {
          const [lo, hi] = river ? R.channelBanks(region,y+t) : frontierShore(y+t);
          return { x: side < 0 ? lo + d : hi - d, y: y + t };
        };
        if (!visible(at(0, 0))) continue;
        if (!river) {
          const deep = side < 0 ? 21 : 11,
            span = 12 + (seed % 23);
          const start = at(1, -7),
            corner = at(deep * 0.62, -2),
            foot = at(deep + (seed % 7), 5);
          poly(
            [start, corner, foot, at(deep - 3, span), at(4, span - 3)],
            side < 0 ? '#645044' : '#473931',
          );
          poly(
            [start, at(-3, 1), at(-4, span - 7), at(4, span - 3), corner],
            side < 0 ? '#927358' : '#735b46',
          );
          line(start, corner, '#c09b72', 0.95);
          line(corner, foot, '#372f29', 1.2);
          line(at(deep * 0.64, 6), at(deep * 0.56, span - 3), '#382f29aa', 1);
        }
        const count = river ? 2 + (seed % 3) : 1 + (seed % 2);
        for (let k = 0; k < count; k++) {
          const r = k === 0 ? 5 + (seed % 6) : 2 + ((seed >>> (k * 3)) % 4);
          const x = river ? (k === 0 ? 3 + (seed % 9) : -6 + k * 3) : -5 - (seed % 3),
            z = k * 11;
          const q = (u, v) => at(x + r * u, z + r * v);
          const a = q(-1, -0.1),
            c = q(0.22, -1.2),
            d = q(1, -0.4),
            e = q(0.8, 0.62),
            f = q(-0.4, 1);
          poly([a, c, d, q(1.2, 0.55), q(-0.1, 1.38), f], river ? '#384f49' : '#43372d');
          poly([a, c, d, e, f], river ? '#707767' : '#8b7359');
          poly([a, c, d, q(0.05, 0.24)], river ? '#a1a287' : '#ae9473');
          if (river && k === 0) {
            line(q(0.85, 0.58), q(0.5, 1.85), '#b1d4bfaa', 1.45);
            line(q(0.23, 1.8), q(0.1, 2.5), '#dce7cc77', 0.9);
          }
        }
      }
    }
  }

  // Generate only visible accents. Both renderers use the same world-space
  // phase, so the current stays attached to the channel during camera travel.
  const riverBands = [[0, 14, 1.04, '#7eb8bd'], [7, 12, 1.4, '#c1e7d9']];
  const riverWithWake = [...riverBands, [1, 7, .84, '#85bbb9', -6, 3.2]];

  // Keep old scenery IDs in saves, but bake beds and flowers into the ground.
  const fieldDetails=new Set(['aesthetic-hamlet-8','world-life-civilian-2','regional-handoff-0',
    'aesthetic-town-115','frontier-layout-emberwatch-livelihood-6','frontier-layout-roadworks-yard-21',
    'frontier-layout-emberwatch-livelihood-7','frontier-layout-route-north-ravine-works-53',
    'aesthetic-nature-13','aesthetic-nature-14','aesthetic-nature-34','aesthetic-nature-46']);
  function frontierGroundDetail(e){
    return e.structure==='battlefield-poppies'||fieldDetails.has(e.id);
  }
  function emberwatchGround(ctx,screen,visible,rect,props){
    ctx.save();
    ctx.lineCap='round';
    function dot(x,y,w,h,c,a=0){
      ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);ctx.fill();
    }
    function stroke(x,y,u,v,c,w){
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    }
    // Each plot or flower drift has an independent seed so clipping cannot alter its neighbours.
    let seed=1;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let x=25;x<3400;x+=74)for(let y=27;y<3400;y+=71){
      if(!visible({x,y}))continue;
      seed=(Math.imul(x,73856093)^Math.imul(y,19349663))>>>0;
      const p=screen({x:x+rand()*66-33,y:y+rand()*64-32});
      const scorched=x>1540;
      for(let j=0;j<6;j++){
        const u=p.x+rand()*46-23,v=p.y+rand()*18-9;
        dot(u,v,2+rand()*11,1+rand()*2.6,j%2?'#261d1817':scorched?'#ce9f7933':'#d8c87219',rand()*.6-.3);
      }
      if(rand()<(scorched ? .65 : .22))for(let j=0;j<4;j++){
        const u=p.x+rand()*22,v=p.y+rand()*9,w=1+rand()*3.2;
        dot(u,v,w,w*.56,'#352c2599');dot(u-.4,v-.9,w*.82,w*.4,'#ac947688');
      }
    }
    // Rear crofts, then the west and market gardens. Leave working headlands.
    const plots=[
      [60,55,345,137,0],[305,165,489,245,1],[575,55,655,254,2],
      [812,68,1040,199,0],[68,572,144,798,1],[259,583,364,763,2],
      [235,855,382,972,1],[76,1105,193,1218,2],[218,1180,285,1358,0],[286,1180,365,1245,0],
      [535,868,697,955,1],[537,1040,728,1187,2],[515,1208,725,1260,0],
      [1095,1465,1210,1556,1]
    ];
    for(const [a,b,c,d,k] of plots){
      if(!visible({x:(a+c)/2,y:(b+d)/2})&&!visible({x:a,y:b})&&!visible({x:c,y:d}))continue;
      seed=a*433+b;
      rect(a-4,c+4,b-4,d+4,'#99754d88');
      rect(a,c,b,d,'#725137');
      for(let y=b+8;y<d;y+=15){
        rect(a+2,c-2,y-5,y+3,'#97673e');
        rect(a+3,c-3,y+4,y+7,'#523f2f');
        for(let x=a+7;x<c-4;x+=9){
          const p=screen({x:x+rand()*3,y:y+rand()*3}),u=p.x,v=p.y;
          dot(u,v,5,2.4,'#473827a6');
          if(rand()<.055)continue;
          if(k===0){
            for(let i=-1;i<=1;i++){
              const h=3+rand()*5;
              stroke(u+i,v,u+i*2,v-h,'#b09742',1.3);
              dot(u+i*2,v-h,1.2,2.5,i?'#c49c48':'#e6c368',i*.25);
            }
          }else{
            dot(u,v-2,4,2.8,k===1?'#384f2d':'#58602c');
            dot(u-2,v-4,3,1.7,k===1?'#779444':'#9ea342',.5);
            dot(u+2,v-4,3,1.9,k===1?'#97b453':'#b6b550',-.65);
            if(k===2&&rand()<.28)dot(u,v-1,2.4,1.8,'#d98932');
          }
        }
      }
    }
    // A low plank trough beside the western well. The open end faces the beds.
    rect(146,202,851,878,'#493928');
    rect(147,201,851,873,'#b18b59');
    rect(150,198,854,870,'#533e2b');
    rect(152,196,856,868,'#548684');
    rect(154,182,858,860,'#a4c1a1');
    // Low split rails follow selected plot boundaries, with open access from the lanes.
    function rails(x,y,u,v){
      const n=Math.ceil(Math.hypot(u-x,v-y)/38);
      let prev;
      for(let i=0;i<=n;i++){
        const p=screen({x:x+(u-x)*i/n,y:y+(v-y)*i/n});
        if(prev)for(const h of [4,10]){
          stroke(prev.x,prev.y-h,p.x,p.y-h,'#503824',3);
          stroke(prev.x,prev.y-h-1,p.x,p.y-h-1,'#bd9664',1.4);
        }
        stroke(p.x,p.y,p.x,p.y-13,'#533722',3.8);
        stroke(p.x-1,p.y-2,p.x-1,p.y-14,'#d0ad75',1.7);
        prev=p;
      }
    }
    for(const edge of [[60,55,60,209],[60,55,345,55],[493,165,493,248],[815,62,1045,62],
      [1045,62,1045,199],[68,810,160,810],[68,810,68,575],[383,845,383,975],
      [76,1230,128,1230],[195,1230,195,1100],[220,1370,290,1370],[375,1240,375,1180],
      [510,1270,562,1270],[736,1270,736,1200],[532,860,708,860],[1090,1420,1133,1420]]){
      if(visible({x:edge[0],y:edge[1]})||visible({x:edge[2],y:edge[3]}))rails(...edge);
    }
    for(const p of props){
      if(p.structure!=='battlefield-poppies'||!visible(p))continue;
      seed=frontierSeed(p);
      const count=7+Math.floor(rand()*11),angle=rand()*Math.PI*2;
      for(let j=0;j<count;j++){
        const t=rand()*94-47;
        const x=p.x+Math.cos(angle)*t+rand()*32-16,y=p.y+Math.sin(angle)*t+rand()*32-16;
        const [l,r]=frontierShore(y);
        const shoreX=x>l-6&&x<r+6 ? (p.x<1455 ? l-8-rand()*31 : r+8+rand()*31) : x;
        const q=screen({x:shoreX,y}),u=q.x,v=q.y,h=3+rand()*6;
        dot(u,v,4,1.8,'#526930',rand()-.5);
        stroke(u,v,u+1,v-h,'#698035',1);
        dot(u+1,v-h,2.8,2,'#a72619');
        dot(u,v-h-1,1.9,1.7,j%3?'#e54629':'#f46439');
        dot(u+2,v-h-1,1.6,1.5,'#ff6040');
        dot(u+1,v-h,.8,.8,'#42251e');
      }
    }
    ctx.restore();
  }
  function frontierBanks(ctx, screen, bounds) {
    const gaps = R.barriers[3].gaps;
    const vis = (p) => p.x > -115 && p.x < bounds.width + 115 && p.y > -85 && p.y < bounds.height + 85;
    const pos = (y, f) => {
      const [a, b] = frontierShore(y);
      return screen({ x: a + (b - a) * f, y });
    };
    const clear = (y, n) => gaps.every(([a, b]) => y + n < a - 12 || y > b + 12);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function ink(p, c, w, a) {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      for (let q of p) ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    function dot(x, y, w, h, c, a = 1, angle = 0) {
      ctx.globalAlpha = a;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    // Islets of growth on the surviving river terraces.
    for (let s of [-1, 1])
      for (let i = 0; i < 109; i++) {
        let seed = Math.imul(i + 5 + s * 211, 134775813) >>> 0;
        const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
        const y = i * 31 + 20 * rnd(),
          k = s < 0 ? 0 : 1,
          p = pos(y, k + s * 0.085);
        if (!vis(p) || !clear(y - 25, 55) || rnd() < 0.41) continue;
        const count = 2 + Math.floor(7 * rnd());
        for (let j = 0; j < count; j++) {
          let x = p.x + (rnd() - 0.5) * 33,
            v = p.y + (rnd() - 0.5) * 10;
          dot(x, v, 5 + rnd() * 8, 2 + rnd() * 2, '#364b30', 0.43);
          for (let h = 0; h < 6; h++) {
            let a = rnd() * 1.65 - 0.82,
              b = 3 + 7 * rnd();
            dot(
              x + Math.sin(a) * b * 0.5,
              v - Math.cos(a) * b * 0.42,
              1 + rnd() * 0.6,
              b * 0.52,
              ['#405c39', '#628143', '#81914f', '#9d9e59'][h % 4],
              1,
              a,
            );
          }
          if (rnd() < 0.19) {
            ink(
              [
                { x, y: v },
                { x: x + 1, y: v - 11 },
              ],
              '#465c33',
              1,
              1,
            );
            dot(x + 1, v - 11, 2.6, 2, '#8c3430');
            dot(x + 0.6, v - 11.7, 2.3, 1.5, '#e76746');
            dot(x + 0.7, v - 11, 0.8, 0.65, '#552e2b');
          }
        }
      }
    ctx.restore();
  }

  // Accumulate channel area once so the Ironroot current accelerates in narrows.
  let highlandArea;
  function riverMotion(region, screen, visible, time, result) {
    const b = R.barriers[region],
      limit = b.bounds[3];
    const point = (y, f) => {
      const [a, c] = R.channelBanks(region, y);
      return screen({ x: a + (c - a) * f, y });
    };
    const stroke = (points, bands, alpha, glint = false) => {
      if (alpha > 0) result.push({ kind: 'current', points, bands, alpha, glint });
    };
    const path = (fn) => Array.from({ length: 14 }, (_, i) => fn(i / 13));
    const clearance = (y, len) =>
      Math.min(
        1,
        (limit - y - len) / 28,
        y / 24,
        ...b.gaps.map(([a, c]) => Math.max(a - y - len - 12, y - c - 12) / 32),
      );
    if (region === 1) {
      // Narrow feeder and wide, sheltered basin have different flow rates.
      for (let j = 0; j < 32; j++) {
        const x = (j * 35 + time * 19) % 1120;
        if (x > 1093 || !visible(screen({ x, y: R.drainageBanks(x).y }))) continue;
        const pts = path((u) => {
          const z = x + 26 * u,
            d = R.drainageBanks(z);
          return screen({
            x: z,
            y: d.y + d.width * (0.45 * Math.sin(j * 8.19) + 0.07 * Math.sin(z * 0.072 + j)),
          });
        });
        stroke(
          pts,
          [
            [0, 14, 1.3, '#a0cdb9'],
            [4, 9, 1, '#cbdaba'],
          ],
          (0.23 + 0.14 * Math.sin(j * 7 + time * 1.16)) * Math.min(1, x / 50, (1094 - x) / 50),
        );
      }
      for (let j = 0; j < 60; j++) {
        const y = 1480 + ((j * 9.2 + time * 5) % 550);
        const fade = Math.min(clearance(y, 16), (y - 1480) / 35, (2030 - y) / 35);
        const p = point(y, 0.14 + 0.72 * ((j * 0.61803) % 1));
        if (fade <= 0 || !visible(p)) continue;
        stroke(
          path((u) => ({
            x: p.x + (u - 0.5) * (16 + (j % 4) * 5),
            y: p.y + 0.65 * Math.sin(u * 9 + j + time),
          })),
          [[0, 14, 1.3, j % 4 ? '#b8d7b4' : '#264e5d']],
          (0.18 + 0.11 * Math.sin(j + time * 0.96)) * fade,
        );
      }
      return;
    }
    const hills = region === 2;
    if (hills && !highlandArea) {
      const bins = [0];
      for (let y = 0; y < limit; y += 5) {
        const [a, c] = R.channelBanks(2, y);
        bins.push(bins.at(-1) + (c - a) * 5);
      }
      highlandArea = bins;
    }
    const count = hills ? 179 : 115;
    for (let j = 0; j < count; j++) {
      let y, f, len;
      if (hills) {
        f = 0.5 + 0.34 * Math.sin(3.78 * j + 0.74 * Math.sin(j * 7.1));
        const total = highlandArea.at(-1),
          v =
            (((j + 0.32 * Math.sin(j * 32.65)) * total) / count +
              time * 8900 * (1 - 0.76 * Math.abs(f - 0.5))) %
            total;
        let low = 0,
          hi = highlandArea.length - 1;
        while (hi - low > 1) {
          const mid = (low + hi) >> 1;
          if (highlandArea[mid] <= v) low = mid;
          else hi = mid;
        }
        y = (low + (v - highlandArea[low]) / (highlandArea[hi] - highlandArea[low])) * 5;
        len = 33 + 14 * Math.cos(j * 7.23);
      } else {
        y = (j * 29.55 + Math.sin(j * 8.15) * 10 + time * (30 + 7 * Math.cos(j * 5))) % limit;
        f = 0.52 + 0.205 * Math.sin(j * 7.9);
        len = 30 + 11 * Math.sin(j * 5.19);
      }
      const fade = clearance(y, len);
      if (fade <= 0 || !visible(point(y, f))) continue;
      const pts = path((u) => {
        const z = y + u * len;
        return point(
          z,
          f +
            (hills
              ? 0.044 * Math.sin(z * 0.036 + f * 4) +
                0.011 * Math.sin(z * 0.176 + j * 0.7 + time * 1.9) +
                0.009 * Math.cos(u * 8 + j)
              : 0.024 * Math.sin(z * 0.08 + j) + 0.009 * Math.sin(u * 7.84 + time + j)),
        );
      });
      const alpha =
        fade *
        (hills
          ? 0.18 + 0.64 * (0.52 + 0.48 * Math.cos(j * 1.78 + time * 2.78)) ** 1.6
          : 0.57 + 0.38 * Math.sin(j * 7 + time * 1.82));
      if (j % 4 === 0) {
        stroke(pts, [[0, 14, 2.1, '#184e62']], 0.47 * alpha);
        continue;
      }
      const bands = [
        [0, 14, 1.08, hills ? '#77bcb8' : '#70a9a6'],
        [5, 11, hills ? 1.32 : 1.55, hills ? '#d3f2e4' : '#d6eee2'],
      ];
      if (hills ? j % 3 : j % 3 === 0) bands.push([3, 8, 0.94, '#86c1bc', -4, 2.8]);
      stroke(pts, bands, alpha, hills && j % 5 === 1);
    }
    // Short standing ripples along the bank. Leave every bridge approach clear.
    for (let j = 0; j < (hills ? 51 : 46); j++) {
      const y = 36 + (limit * j) / (hills ? 51 : 46) + 17 * Math.cos(j * 7.92),
        side = j % 2 ? 1 : -1;
      const f = hills ? (side === 1 ? 0.09 : 0.91) : side === 1 ? 0.305 : 0.766;
      if (clearance(y, 40) <= 0 || !visible(point(y, f))) continue;
      const phase = time * (hills ? 4.2 : 2.3) + j * 9;
      for (let m = 0; m < (hills ? 2 : 3); m++) {
        const v = y + m * 7 + 2 * Math.cos(phase + m);
        const pts = path((u) =>
          point(
            v + u * (hills ? 28 : 15 - m * 2),
            f + side * (0.015 * m + (hills ? 0.05 : 0.023) * Math.sin(u * 3.4)),
          ),
        );
        stroke(
          pts,
          hills
            ? [
                [0, 14, 1.8, '#88ccc4'],
                [2, 8, 1.26, '#e8faf1'],
              ]
            : [[0, 14, 0.95, '#a6d8c2']],
          ((hills ? 0.48 : 0.3) + 0.16 * Math.sin(phase - m)) * (1 - 0.23 * m),
        );
      }
    }
  }

  function surfaceMotion(region, screen, bounds, time) {
    const result = [];
    const visible = p => p.x > -50 && p.x < bounds.width + 50 && p.y > -32 && p.y < bounds.height + 32;
    function reflection(x, y, angle, rx, ry, alpha, shade) {
      result.push({ kind: 'reflection', x, y, angle, rx, ry, alpha, shade });
    }
    function breeze(pool, offset = 0) {
      const u = ((time + offset) % 8 - 1.6) / 4.6;
      if (u <= 0 || u >= 1) return;
      const p = screen(pool);
      const scale = Math.min(1, (pool.r || pool.rx) / 165, (pool.r || pool.ry) / 150);
      for (let j = 0; j < 6; j++) {
        const k = u * 1.52 - j * .104;
        if (k <= 0 || k >= 1) continue;
        const x = p.x + (-57 + 79 * k + Math.sin(j * 4) * 16) * scale;
        const y = p.y + (-17 + 5 * j + 6 * k) * scale;
        if (visible({ x, y })) reflection(x, y, -.052, (19 + j % 3 * 7) * scale,
          (3 + j % 2) * scale, Math.sin(Math.PI * k) ** 2 * (region === 3 ? .14 : .23), j % 3 === 1);
      }
    }
    // Drift parallel to each real coast, on its wet side. Reject short
    // concave corners and keep away from the ferry and its approach.
    if (region === 1 || region === 2) {
      const marsh = region === 1;
      const {water, dock, boat} = R.harbors[marsh ? 'march' : 'highlands'];
      const bank = water.points;
      for (let j = 1; j < water.bankCount; j++) {
        const a = bank[j - 1], b = bank[j];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        if (len < 44) continue;
        const dx = (b.x - a.x) / len, dy = (b.y - a.y) / len;
        const phase = j * 2.4 + time * (marsh ? .63 : 1.07);
        const depth = (marsh ? 1 : -1) * (32 + 9 * Math.sin(phase));
        const x = (a.x + b.x) / 2 + dy * depth, y = (a.y + b.y) / 2 - dx * depth;
        const p = screen({x, y});
        if (!visible(p) || Math.hypot(boat.x - x, boat.y - y) < 115 ||
            (x > dock.x1 - 85 && x < dock.x2 + 85 && y > dock.y1 - 110 && y < dock.y2 + 85) ||
            !R.harborWaterBlocked(water, x, y)) continue;
        const q = screen({x: x + dx, y: y + dy});
        reflection(p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x), marsh ? 18 : 22,
          marsh ? 5 : 3.5, (marsh ? .14 : .23) * (.68 + .32 * Math.cos(phase)), false);
      }
    }
    if (region === 1) {
      for (const lake of R.terrain[region])
        if (lake.kind === 'water' && lake.r) breeze(lake, lake.x / 180);
    }
    if (region === 0) {
      breeze(R.greenwoodLayout.waters[0]);
      // Original second-pass river proposal. The quiet breeze belongs to the pond only.
      const barrier = R.barriers[0];
      for (let j = 0; j < 100; j++) {
        const y = (j * 43 + time * 29) % 3950;
        if (y > barrier.bounds[3] - 46 ||
            barrier.gaps.some(([lo, hi]) => y > lo - 65 && y < hi + 25)) continue;
        const fraction = .26 + .45 * ((j * .618) % 1);
        const at = (z, f) => {
          const [left, right] = R.channelBanks(0, z);
          return screen({ x: left + (right - left) * f, y: z });
        };
        if (!visible(at(y, fraction))) continue;
        const span = 24 + 12 * Math.sin(j * 3.71);
        const points = Array.from({ length: 14 }, (_, k) =>
          at(y + k * span / 13, fraction + .012 * Math.sin(k * .47 + j + time)));
        result.push({
          kind: 'current', points, bands: j % 3 ? riverWithWake : riverBands,
          alpha: .56 + .33 * Math.sin(j + time * 1.3), glint: j % 4 === 1,
        });
      }
      return result;
    }
    if (region === 1 || region === 3)
      for (const feature of R.terrain[region])
        for (const pool of feature.pools || []) breeze(pool, pool.phase || 0);
    if (region !== 4) {
      riverMotion(region, screen, visible, time, result);
      return result;
    }
    const speed = 11;
    function channel(lo, hi, banks) {
      const length = hi - lo;
      const count = Math.floor(length / 43);
      const point = (y, fraction) => {
        const [left, right] = banks(y);
        return screen({ x: left + (right - left) * fraction, y });
      };
      for (let j = 0; j < count; j++) {
        const y = lo + (j * length / count + time * speed) % length;
        // Leave both the leading filament and the reflection tails off bridge decks.
        const fade = Math.min(1, (y - lo - 32) / 48, (hi - y - 46) / 48);
        if (fade <= 0) continue;
        const p = point(y, moltenCore(y));
        if (!visible(p)) continue;
        {
          const span = 24 + 12 * Math.sin(j * 3.71);
          const points = Array.from({ length: 14 }, (_, k) => {
            const z = y + k * span / 13;
            return point(z, moltenCore(z) + .036 * Math.sin(z * .125));
          });
          result.push({ kind: 'filament', bands:moltenBands, points, age: (j * .617 + time * .5) % 1,
            alpha: fade * (.56 + .33 * Math.sin(j + time * 1.3)), fade });
        }
      }
    }
    function segments(start, end, gaps, banks) {
      for (const [lo, hi] of gaps || []) {
        channel(start, lo, banks);
        start = hi;
      }
      channel(start, end, banks);
    }
    const b = R.barriers[region];
    segments(b.bounds[2], b.bounds[3], b.gaps, y => R.channelBanks(region, y));
    for (const p of R.terrain[region])
      if (p.kind === 'lava') segments(p.y1, p.y2, p.gaps, () => [p.x1, p.x2]);
    return result;
  }

  function softLight(ctx, x, y, rx, ry, rgb, alpha, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.scale(rx, ry);
    ctx.globalAlpha = alpha;
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [offset, opacity] of [[0, 1], [.32, .61], [.68, .16], [1, 0]])
      gradient.addColorStop(offset, 'rgba(' + rgb + ',' + opacity + ')');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function paintSurface(ctx, motion) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const f of motion) {
      if (f.kind === 'reflection') {
        const { x, y, rx, ry, angle, alpha, shade } = f;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        softLight(ctx, 0, 0, rx, ry, shade ? '24,72,81' : '180,218,197', alpha);
        softLight(ctx, rx * .18, 1, rx * .59, ry * .55, shade ? '19,59,79' : '191,223,200', alpha * .72);
        ctx.restore();
      } else {
        const tip = f.points[10];
        if (f.kind === 'filament') softLight(ctx, tip.x, tip.y, 29, 14, '255,147,41', .52 * f.alpha);
        ctx.globalAlpha = f.alpha;
        for (const [start, end, width, color, dx = 0, dy = 0] of f.bands) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          for (let i = start; i < end; i++) ctx.lineTo(f.points[i].x + dx, f.points[i].y + dy);
          ctx.stroke();
        }
        if (f.kind === 'current') {
          if (f.glint) {
            ctx.fillStyle = '#e2fced';
            ctx.beginPath();
            ctx.arc(tip.x - 5, tip.y + 2, .9, 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }
        ctx.globalAlpha = .9 * Math.sin(Math.PI * f.age) * f.fade;
        ctx.fillStyle = '#ffcc60';
        ctx.beginPath();
        ctx.ellipse(tip.x + 5 * f.age, tip.y - f.age * 14, 1.1, 1.7, .43, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Pixi's immutable terrain tiles omit these live strokes and draw them
  // over the cached background using the same world-space composition.
  function terrainMotionLines(region, screen, viewport, time) {
    if (
      !Number.isInteger(region) ||
      region < 0 ||
      region >= R.barriers.length ||
      typeof screen !== 'function' ||
      !Number.isFinite(time)
    )
      return [];
    const bounds = viewport || { width: 10000, height: 10000 },
      lines = surfaceMotion(region, screen, bounds, time);
    const visible = (q) => {
      const p = screen(q);
      return p.x > -150 && p.x < bounds.width + 150 && p.y > -150 && p.y < bounds.height + 150;
    };
    const line = (from, to, color, width) => {
      const a = screen(from),
        b = screen(to);
      if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return;
      if (
        Math.max(a.x, b.x) < -30 ||
        Math.min(a.x, b.x) > bounds.width + 30 ||
        Math.max(a.y, b.y) < -30 ||
        Math.min(a.y, b.y) > bounds.height + 30
      )
        return;
      lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, color, width });
    };
    if (region === 4) crownTerrainMotion(visible, line, time);
    return lines;
  }

function greenPlant(ctx,x,y,id,kind){
  let seed=String(id).split('').reduce((n,c)=>Math.imul(31,n)+c.charCodeAt(0)|0,719);
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  rand();rand();
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
  function dot(x,y,w,h,f,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,7);ctx.fillStyle=f;ctx.fill()}
  function twig(x,y,u,v,f,w){ctx.strokeStyle=f;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
  function leaf(x,y,a,r,w,f){
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r,nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+dx*.48+nx,y+dy*.48+ny,x+dx,y+dy);
    ctx.quadraticCurveTo(x+dx*.52-nx,y+dy*.52-ny,x,y);
    ctx.fillStyle=f;ctx.fill();
  }
  const warm=rand()<.5,p=warm?['#45593b','#607348','#758353','#93965e']:['#40573f','#56704b','#6e8257','#8c965f'];
  function canopy(x,y,r,p,fruit=false){
    dot(x,y,r,r*.63,p[0]);
    for(let j=0;j<8;j++){
      let a=j*.785,l=r*(.34+rand()*.17);
      dot(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.46,l,l*.87,p[0]);
    }
    for(let j=0;j<11;j++){
      let a=j*2.4,d=Math.sqrt(j/11),u=x+r*(Math.cos(a)*d*.76-.08),v=y+r*(Math.sin(a)*d*.51-.13);
      dot(u,v,r*.44,r*.34,p[v>y+.06*r?1:2]);
      if(j%2===0)dot(u-r*.1,v-r*.19,r*.21,r*.092,p[3],-.34);
    }
    if(fruit)for(let j=0;j<2;j++){
      let u=x+(j-.5)*r*.91,v=y+r*(.13+rand()*.35);
      twig(u,v,u+1,v-5,'#403322',1.4);dot(u,v,3.9,4,'#472f25');dot(u,v-.6,3,3.2,j?'#bd6441':'#a75034');dot(u-1,v-2,1,1,'#e4b976');
    }
  }
  const fruitPalette=warm?['#394835','#536343','#697c4c','#90975e']:['#364839','#4c6448','#617a53','#869462'];
  if(kind==='fruit-tree'||kind==='sapling'){
    let young=kind==='sapling',s=young ? .56:(String(id)==="greenwood-orchard-2" ? .76:.89+rand()*.13);
    ctx.scale(s*(rand()<.5?1:-1),s);
    dot(2,4,29,5,'#192c2359');dot(-2,4,17,4,'#182c24ab');
    let k=rand()*16-8, fork=-13-rand()*13, lean=rand()*8-4, left=17+rand()*9, right=18+rand()*8;
    for(let [f,w] of [['#302e24',10],['#735336',6.5],['#9c7747',2]]){
      let a=f==='#9c7747'?-1.8:0;
      twig(a,2,k+a,fork,f,w);twig(k+a,fork,-6+a,-51,f,w*.78);
      for(let j of [-1,1]){
        twig(a,0,j*10,4,f,w*.55);
        let arm=j<0?-left:right;let mid=arm*.72+lean,elbow=-29+j*lean;twig(k+a,fork+2,mid,elbow,f,w*.71);twig(mid,elbow,arm,-47,f,w*.52)
      }
    }
    canopy(0,-50,22,fruitPalette);
    canopy(-left,-43-rand()*10,17+rand()*5,fruitPalette,!young);canopy(right,-43-rand()*10,17+rand()*5,fruitPalette,!young);canopy(k+lean,-57-rand()*10,18+rand()*5,fruitPalette,!young);
    if(young){twig(-11,5,-11,-47,'#473322',5);twig(-11,4,-11,-47,'#c49a62',3);twig(-12,-24,k+4,-22,'#debf75',3)}
  }else if(kind==='bush'||kind==='thicket'){
    const small=kind==='thicket',size=small ? .56+rand()*.19:1;
    ctx.scale(size,size);
    dot(0,1,22,3.5,'#2c382845');
    for(let j=-2;j<=2;j++){
      const a=-1.57+j*.49+rand()*.24-.12,r=14+rand()*11;
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      twig(0,0,dx,dy,'#605638',1.6);
      for(let n=0;n<3;n++){
        const u=dx*(.34+n*.26),v=dy*(.34+n*.26);
        leaf(u,v,a-.94,8+rand()*4,4,p[n]);
        leaf(u,v,a+.81,7+rand()*4,3.8,p[n+1]);
      }
      leaf(dx*.82,dy*.82,a,9,3.9,p[2]);
    }
  }else if(kind==='stone'){
    for(let j=0;j<3;j++){let u=rand()*20-10,v=rand()*4,w=2+rand()*4;dot(u,v,w+1,w*.65,'#394a40');dot(u-.4,v-1,w,w*.51,'#958969');dot(u-1,v-1.7,w*.58,w*.2,'#c2b693')}
  }else{
    let n=kind==='reeds'?3:1;
    for(let j=0;j<n;j++){
      let u=9*(j-(n-1)/2),h=n===3?22:8+rand()*8;
      dot(u,0,10,2.6,'#243f3442');
      for(let i=-2;i<=2;i++){
        let w=i*4,v=-h*(.42+rand()*.67);
        ctx.beginPath();ctx.moveTo(u-1.8,1);ctx.quadraticCurveTo(u+w*.47,v,u+w,v+2);ctx.quadraticCurveTo(u+w*.49,v+3,u+1.8,0);ctx.fillStyle=['#4e633f','#74804e','#93965d','#62744b'][(i+3)%4];ctx.fill()
      }
    }
  }
  ctx.restore()
}
function waterside(ctx,screen,visible,main){
 const cfg=R.greenwoodLayout;
 function place(x,y,k,id){if(!visible({x,y}))return;const p=screen({x,y});greenPlant(ctx,p.x,p.y,id,k)}
 function patch(x,y,i){
   let key=Math.abs(Math.sin(i*46.112)*1588)|0;
   place(x,y,key%9===0?'stone':key%5===1?'thicket':'sedge',key);
   if(key%4!==0)place(x+8,y-5,key%7===0?'stone':'sedge',key+27);
 }
 if(main){
   for(let side of [-1,1]){
     for(let i=0,y=18;y<3190;i++,y+=12+Math.abs(Math.sin(i*9+side))*24){
       if(R.barriers[0].gaps.some(([a,b])=>y>a-48&&y<b+48)||side<0&&Math.abs(y-1550)<39)continue;
       let x=R.channelBanks(0,y)[side>0?1:0], t=Math.sin(y*.034+side*3);
       if(t<-.77)continue;
       patch(x+side*(6+7*Math.abs(Math.cos(i*13))),y,i+side*700);
       if(t>.63 && i%3!==1)place(x+side*27,y-3,'thicket',i*29);
     }
   }
 }else{
   const shore=cfg.waters[0].points;
   for(let i=0;i<shore.length;i++){
     let {x,y}=shore[i];
     if((y<1175&&x>855&&x<963)||(x>976&&y>1308)||Math.sin(i*1.7)<-.37)continue;
     patch(x+(x-900)*.045,y+(y-1260)*.045,i+301);
     if(i%13===0)place(x+(x-900)*.09,y+(y-1260)*.09,'reeds',i+734)
   }
   for(let [x,y,k] of [[851,1109,'sedge'],[867,1110,'stone'],[960,1137,'reeds'],[956,1130,'stone'],[960,1126,'sedge']])place(x,y,k,x);
   for(let idx of [1,4]){
     const pts=cfg.waters[idx].points;
     for(let i=2;i<pts.length-2;i++){
       const a=pts[i],b=pts[pts.length-1-i],x=a.x+.28*(a.x-b.x),y=a.y+.28*(a.y-b.y);
       if(y<30||y>1080||Math.hypot(x-1107,y-765)<74||Math.hypot(x-1262,y-274)<50||i%2===0||i%7===1)continue;
       place(x,y,i%5===0?"stone":"sedge",i+70*idx);
       if(i%8===1)place(x+(a.x-b.x)*.23,y+(a.y-b.y)*.23,'thicket',i*77);
     }
   }
   for(let [idx,path] of [[],[],cfg.headrace,cfg.tailrace].entries()){
    for(let j=1;j<path.length;j++){
     let a=path[j-1],b=path[j],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
     for(let d=11;d<l;d+=32){
       let side=Math.sin(d+j*53)>0?1:-1,r=side*[21,21,15,24][idx],x=a.x+(dx*d-dy*r)/l,y=a.y+(dy*d+dx*r)/l;
       if(((x-900)/142)**2+((y-1260)/124)**2<1||x>1405||Math.hypot(x-1230,y-1535)<63||Math.hypot(x-1107,y-765)<60||Math.hypot(x-1262,y-274)<39)continue;
       place(x,y,d%5===0?'stone':'sedge',x|0)
     }
    }
   }
 }
}

function havenBanks(ctx,screen,poly,line,visible){
  const cfg=R.greenwoodLayout;
  // The open riverside meadow narrows on the approaches to the stone bridge.
  const strip=(start,end,edge,f)=>{
    const inner=[],outer=[];
    for(let y=start;y<=end;y+=8){
      let x=R.channelBanks(0,y)[0],d=edge*(.84+.14*Math.cos(y/47)+.09*Math.sin(y/19))*Math.min(1,(y-start)/68,(end-y)/66);
      inner.push({x:x-10,y});outer.push({x:x-10-d,y});
    }
    poly(inner.concat(outer.reverse()),f);
  };
  for(let [a,b] of [[416,936],[1064,1528]]){
    strip(a,b,94,'#88905d48');strip(a,b,64,'#344f3959');strip(a,b,44,'#76805475');
  }
  function wall(path,depth){
    const p=path.map(([x,y])=>screen({x,y}));
    function block(a,b,f){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x,b.y+depth);ctx.lineTo(a.x,a.y+depth);ctx.closePath();ctx.fillStyle=f;ctx.fill()
    }
    ctx.save();ctx.lineJoin='round';
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/14);
      const q=t=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
      block(a,b,'#4c513c');
      for(let j=0;j<n;j++){
        let u=q(j/n),v=q((j+.94)/n);
        block(u,v,['#837c5b','#74765b','#918260','#78755a'][(i+j)%4]);
      }
      ctx.strokeStyle='#b9a57c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      ctx.strokeStyle='#404634';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a.x,a.y+depth);ctx.lineTo(b.x,b.y+depth);ctx.stroke();
    }
    ctx.restore()
  }
  // Discontinuous low retaining courses bordering the carpenter yard and well.
  wall([[990,607],[1040,610],[1105,578],[1154,529],[1172,460],[1168,416]],6);
  wall([[741,997],[800,987],[832,964],[846,917],[877,855],[940,797]],6);
  // Lower maintenance bench. The center notch releases into the dry channel.
  const path=[[839,1330],[866,1382],[926,1444],[1006,1488],[1071,1497],[1120,1489],[1166,1490]];
  function bed(w,c){
    const l=[],r=[];
    for(let i=0;i<path.length;i++){
      let [x,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],d=w/Math.hypot(dx,dy);
      l.push({x:x-dy*d,y:y+dx*d});r.push({x:x+dy*d,y:y-dx*d})
    }
    poly([...l,...r.reverse()],c)
  }
  bed(22,'#495c40');bed(18,'#928965');bed(13,'#727459');bed(9,'#586b5a');
  for(let j=0;j<20;j++){
    const i=1+j%5,t=(j*37%97)/100;
    let x=path[i][0]*(1-t)+path[i+1][0]*t,y=path[i][1]*(1-t)+path[i+1][1]*t;
    const p=screen({x,y:y+Math.sin(j*23)*9});
    ctx.fillStyle=j%3?'#aaa07a':'#585f4c';
    ctx.beginPath();ctx.ellipse(p.x,p.y,2+j%3,1.5,0,0,7);ctx.fill()
  }
  wall([[774,1313],[801,1362],[836,1385],[853,1392]],8);
  wall([[886,1369],[938,1367],[978,1342]],8);
}

  function terrain(
    ctx,
    screen,
    region = 0,
    size = 3000,
    materialLayer = null,
    viewport = null,
    inheritedDecks = [],
    staticTerrainTimeSeconds = null,
    omitTerrainMotion = false,
    props = [],
  ) {
    const bounds = viewport || {
      width: ctx.canvas?.width || 10000,
      height: ctx.canvas?.height || 10000,
    };
    // A full-region atlas spans several event-loop frames. Reuse one water
    // animation phase across its tiles so a river cannot develop seams just
    // because one tile was painted a moment later. Normal live Canvas uses
    // the original animated clock, unchanged.
    const time = Number.isFinite(staticTerrainTimeSeconds)
      ? staticTerrainTimeSeconds
      : (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    const poly = (points, color, material = null) => {
      const ps = points.map(screen);
      if (outsideScreen(ps, bounds, 100)) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      ps.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      if (material) materialLayer?.paint(ctx, material, screen, points);
    };
    const rect = (x1, x2, y1, y2, color, material = null) =>
      poly(
        [
          { x: x1, y: y1 },
          { x: x2, y: y1 },
          { x: x2, y: y2 },
          { x: x1, y: y2 },
        ],
        color,
        material,
      );
    const line = (a, b, color, width = 1) => {
      a = screen(a);
      b = screen(b);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    const visible = (q) => {
      const p = screen(q);
      return p.x > -150 && p.x < bounds.width + 150 && p.y > -150 && p.y < bounds.height + 150;
    };
    const strip = (kind, x1, x2, y1, y2, banks = null) => {
      if (y2 <= y1) return;
      // Skip channels fully outside the viewport before expanding their paths.
      if (
        viewport &&
        outsideScreen(
          [
            { x: x1 - 10, y: y1 },
            { x: x2 + 10, y: y1 },
            { x: x1 - 10, y: y2 },
            { x: x2 + 10, y: y2 },
          ].map(screen),
          bounds,
          180,
        )
      )
        return;
      const water = kind === 'water',
        lava = kind === 'lava',
        cliff = kind === 'cliff',
        greenwoodShore = water && region === 0 && R.greenwoodLayout?.version === 2,
        width = x2 - x1,
        bank = water ? (region === 1 ? '#677561' : '#64725a') : lava ? '#54413e' : '#726c5d';
      if (lava) {
        art_molten(poly, banks, x1, x2, y1, y2);
        return;
      }
      const ribbon = (inset, color, material = null) => {
        if (!banks) return rect(x1 + inset, x2 - inset, y1, y2, color, material);
        const left = [],
          right = [];
        for (let y = y1; y <= y2; y = Math.min(y2, y + 12)) {
          const [lo, hi] = banks(y);
          const margin=greenwoodShore&&inset<0?-inset:0;
          left.push({ x: lo + inset -margin*(.24*Math.sin(y*.053)+.11*Math.sin(y*.125)), y });
          right.push({ x: hi - inset +margin*(.23*Math.sin(y*.071)+.18*Math.cos(y*.14)), y });
          if (y === y2) break;
        }
        poly([...left, ...right.reverse()], color, material);
      };
      // The bank contour is the *same* profile used by collision. Greenwood's
      // graded material shoulders replace the old repetitive triangular teeth;
      // all other region art is deliberately unchanged.
      if (greenwoodShore) {
        ribbon(-22, '#465a49');
        ribbon(-15, '#61705a');
        ribbon(-8, '#718066');
        ribbon(-3, '#3d6064');
        ribbon(0, '#285d70');
        ribbon(7, '#397783');
      } else {
        ribbon(-8, bank);
        ribbon(0, water ? '#285d70' : lava ? '#672f28' : cliff ? '#494b43' : '#222729');
        ribbon(
          7,
          water ? '#397783' : lava ? '#b44e2c' : cliff ? '#616357' : '#30363a',
          water ? null : lava ? 'terrain:lava:crust' : 'terrain:rock:cliff-ravine',
        );
      }
      if (greenwoodShore) {
        waterside(ctx,screen,visible,true);
      } else if (region !== 1) {
        for (let y = y1; y < y2; y += 58) {
          const end = Math.min(y2, y + 58),
            seed = Math.imul(Math.floor(y / 58) + region * 17, 73856093) >>> 0,
            tooth = 8 + (seed % 12);
          for (const side of [-1, 1]) {
            const local = banks ? banks(y) : [x1, x2],
              edge = side < 0 ? local[0] : local[1],
              inside = edge - side * Math.min(tooth, width * 0.25),
              mid = y + (end - y) * (0.3 + (seed % 4) * 0.1);
            poly(
              [
                { x: edge, y },
                { x: inside, y: mid },
                { x: edge - side * 6, y: end },
                { x: edge, y: end },
              ],
              water
                ? side < 0
                  ? '#536a57'
                  : '#6a7c64'
                : lava
                  ? seed % 2
                    ? '#423b3b'
                    : '#574039'
                  : side < 0
                    ? '#696b61'
                    : '#4b514c',
            );
            if (!water && !lava)
              line({ x: edge - side * 3, y: y + 10 }, { x: inside, y: mid }, '#a3a18b77', 1);
            if (water)
              line({ x: edge - side * 2, y: y + 8 }, { x: inside, y: mid }, '#afc0a044', 1.3);
            else if (lava)
              line({ x: edge - side * 4, y: y + 12 }, { x: inside, y: mid }, '#b5917855', 1);
          }
        }
      }
      for (let y = y1 + 24; !water && y < y2 - 8; y += 48) {
        const [localX1, localX2] = banks ? banks(y) : [x1, x2],
          localWidth = localX2 - localX1,
          q = { x: (localX1 + localX2) / 2, y };
        if (!visible(q)) continue;
        const phase = Math.sin(time * (water ? 0.9 : 1.3) + y * 0.035),
          seed = Math.abs(Math.floor(y * 13 + region * 47));
        if (lava) {
          const mid = localX1 + localWidth * (0.4 + (seed % 3) * 0.08);
          if (!omitTerrainMotion) {
            line({ x: mid - 10, y }, { x: mid + 8, y: y + 11 + phase * 3 }, '#ffd076', 2);
            line({ x: mid + 8, y: y + 11 + phase * 3 }, { x: mid - 4, y: y + 27 }, '#ed963f', 1.5);
          }
          poly(
            [
              { x: x1 + width * 0.24, y: y + 28 },
              { x: x1 + width * 0.38, y: y + 32 },
              { x: x1 + width * 0.45, y: y + 39 },
              { x: x1 + width * 0.22, y: y + 36 },
            ],
            '#4b3633',
          );
        } else {
          const x = x1 + width * 0.3;
          line({ x, y }, { x: x + width * 0.45, y: y + 12 }, cliff ? '#9a9b8777' : '#586067', 1.5);
          line(
            { x: x + width * 0.15, y: y + 7 },
            { x: x + width * 0.3, y: y + 26 },
            '#191f2388',
            2,
          );
        }
      }
      for (const side of [0, 1]) {
        for (let y = y1; y < y2; y += 24) {
          const end = Math.min(y2, y + 24),
            lo = banks ? banks(y)[side] : [x1, x2][side],
            hi = banks ? banks(end)[side] : [x1, x2][side];
          // Avoid drawing a hard continuous bright outline down both Greenwood banks.
          const quiet = greenwoodShore && (Math.floor(y / 24) * 13 + side * 7) % 9 < 4;
          if (!quiet)
            line(
              { x: lo, y },
              { x: hi, y: end },
              greenwoodShore ? '#99b49b4d' : water ? '#aec6a888' : lava ? '#d6956866' : '#ada88c99',
              greenwoodShore ? 1.1 : 1.5,
            );
        }
      }
    };
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Broad feathered material patches are stable in world space, independent of tile and camera edges.
    ctx.save();
    ctx.beginPath();
    [
      { x: 0, y: 0 },
      { x: size, y: 0 },
      { x: size, y: size },
      { x: 0, y: size },
    ]
      .map(screen)
      .forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.clip();
    const materials = [
      ['#75905a', '#182e24', '#92714b'],
      ['#6f785b', '#162f37', '#86734f'],
      ['#8c8b71', '#2a4438', '#b4a489'],
      ['#a08060', '#272628', '#775344'],
      ['#776183', '#181e28', '#555369'],
    ][region];
    for (let x = 160; x < size; x += 360)
      for (let y = 160; y < size; y += 360) {
        const seed =
            (Math.imul(x + 17, 73856093) ^ Math.imul(y + 37 + region * 11, 19349663)) >>> 0,
          q = screen({ x: x + (seed % 121) - 60, y: y + ((seed >>> 8) % 121) - 60 }),
          radius = 190 + (seed % 95),
          rx = radius * 0.76 * Math.SQRT2,
          ry = radius * 0.27 * Math.SQRT2;
        if (q.x + rx < 0 || q.x - rx > bounds.width || q.y + ry < 0 || q.y - ry > bounds.height)
          continue;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.scale(1, 0.27 / 0.76);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx),
          color = materials[seed % 3];
        g.addColorStop(0, color + '50');
        g.addColorStop(0.45, color + '22');
        g.addColorStop(1, color + '00');
        ctx.fillStyle = g;
        ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
        ctx.restore();
      }

    if (region === 3) {
      // The country is recovering in selected cool-earth districts, not
      // uniformly greening. Roads, ravine, pools and buildings paint later.
      // A single restrained, west-to-east soil wash connects the old siege
      // verge and inhabited woodland. The local site washes supply variation,
      // rather than looking like unrelated green stamps on an ash background.
      const start = screen({ x: 0, y: 0 });
      ctx.save();
      ctx.transform(0.76, 0.27, -0.76, 0.27, start.x, start.y);
      const settledSoil = ctx.createLinearGradient(0, 0, 2000, 0);
      settledSoil.addColorStop(0, 'rgba(107,138,76,0.66)');
      settledSoil.addColorStop(0.45, 'rgba(110,131,72,0.49)');
      settledSoil.addColorStop(0.8, 'rgba(133,126,74,0.16)');
      settledSoil.addColorStop(1, 'rgba(103,118,83,0)');
      ctx.fillStyle = settledSoil;
      ctx.fillRect(0, 0, size, size);
      // Compacted clay below the landing apron and the hatchery work area.
      for(const [x,y,w,h] of [[2540,390,270,210],[2870,300,335,245],[3100,950,200,145]]){
        ctx.save();ctx.translate(x,y);ctx.scale(w,h);
        const clay=ctx.createRadialGradient(0,0,0,0,0,1);
        clay.addColorStop(0,'#b88751a8');clay.addColorStop(.66,'#9963376e');
        clay.addColorStop(1,'#98674600');ctx.fillStyle=clay;
        ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
      ctx.restore();
      for (const z of frontierGroundZones) {
        const p = screen({ x: z.x, y: z.y }),
          radius = (z.rx + z.ry) * 0.76;
        if (
          p.x < -radius - 100 ||
          p.x > bounds.width + radius + 100 ||
          p.y < -radius - 100 ||
          p.y > bounds.height + radius + 100
        )
          continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.transform(0.76, 0.27, -0.76, 0.27, 0, 0);
        ctx.scale(z.rx, z.ry);
        const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        wash.addColorStop(0, `rgba(${z.rgb},${(z.strength * 0.58).toFixed(3)})`);
        wash.addColorStop(0.46, `rgba(${z.rgb},${(z.strength * 0.39).toFixed(3)})`);
        wash.addColorStop(0.85, `rgba(${z.rgb},${(z.strength * 0.06).toFixed(3)})`);
        wash.addColorStop(1, `rgba(${z.rgb},0)`);
        ctx.fillStyle = wash;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Sparse rooted grass in world coordinates: no checkerboard tiling.
      // All static and viewport-culled, including Canvas and Pixi backgrounds.
      for (let x = 65; x < size; x += 99)
        for (let y = 80; y < size; y += 99) {
          const seed =
              (Math.imul(Math.floor(x / 99) + 17, 73856093) ^
                Math.imul(Math.floor(y / 99) + 29, 19349663)) >>>
              0,
            wx = x + (seed % 35) - 17,
            wy = y + ((seed >>> 8) % 39) - 19;
          // Viewport check before the heavier lore-surface lookup. These tufts
          // are static cached terrain, not part of per-frame actor drawing.
          const p = screen({ x: wx, y: wy });
          if (p.x < -40 || p.y < -24 || p.x > bounds.width + 40 || p.y > bounds.height + 24)
            continue;
          const recovery = frontierGroundRecoveryAt(wx, wy);
          if (recovery < 0.14 || (seed % 101) / 101 > recovery * 1.35) continue;
          ctx.save();
          // Low clumps on the cool soil, beneath roads and settlement floors.
          ctx.fillStyle = seed % 2 ? '#a9b76a24' : '#364d3229';
          for(let j=0;j<4;j++){
            ctx.beginPath();
            ctx.ellipse(p.x+((seed>>>(j*4))%33)-16,p.y+(j-2)*4,
              8+((seed>>>(j*5))%13),3+j,(j%2?1:-1)*.25,0,Math.PI*2);
            ctx.fill();
          }
          ctx.strokeStyle = seed % 3 ? '#879875' : '#a1a77a';
          ctx.lineWidth = 0.95;
          for (const offset of [-5, 0, 5]) {
            const height = 5 + ((seed + offset + 30) % 6);
            ctx.beginPath();
            ctx.moveTo(p.x + offset, p.y + 2);
            ctx.quadraticCurveTo(
              p.x + offset + 1,
              p.y - height * 0.55,
              p.x + offset + (offset < 0 ? -2 : 3),
              p.y - height,
            );
            ctx.stroke();
          }
          ctx.restore();
        }
    }
    ctx.restore();
    if(region===3)emberwatchGround(ctx,screen,visible,rect,props);
    if (region === 0 && R.greenwoodLayout?.version === 2)
      GreenwoodLandscape.drawGround(ctx, screen, R.greenwoodLayout, bounds);
    if(region===0 && R.greenwoodLayout?.version===2)havenBanks(ctx,screen,poly,line,visible);
    const b = R.barriers[region];
    if (region === 2 || region === 3) {
      rockyChannel(region, poly, line, visible);
      if(region===2)art_iron_art.ground(ctx,screen,visible,R,props);

    } else strip(b.kind, ...b.bounds, (y) => R.channelBanks(region, y));
    if (region === 1) {
      marches.soil(poly, line, visible);
      // The shallow course remains walkable. Blend into the basin without
      // drawing the old squared end or crossing the far bank.
      const ribbon = (scale, color, offset = 0) => {
        const north = [], south = [];
        for (let x = 0; x <= 1270; x += 10) {
          const { y, width } = R.drainageBanks(x);
          const mid = y + Math.sin(x * 0.023) * 5 + offset;
          const w = width * scale + 3 * Math.sin(x * 0.045);
          for (const side of [-1, 1]) {
            const py = mid + side * w;
            const edge = x > 1100 ? Math.min(x, R.channelBanks(1, py)[0] + 3) : x;
            (side < 0 ? north : south).push({ x: edge, y: py });
          }
        }
        poly([...north, ...south.reverse()], color);
      };
      ribbon(1.21, '#756e5788');
      ribbon(1.04, '#68765a');
      ribbon(0.91, '#47736a');
      ribbon(0.67, '#406e70');
      ribbon(0.34, '#39778399', 4);
      for (let n = 0; n < 45; n++) {
        const x = 166 + n * 22, { y, width } = R.drainageBanks(x);
        const side = n % 2 ? 1 : -1;
        const py = y + side * width * (0.94 + 0.13 * Math.sin(n * 8));
        if (x >= R.channelBanks(1, py)[0] - 20 && x > 1100) continue;
        if (n % 3) line({ x, y: py }, { x: x + 13, y: py + 3 }, '#b8b18b77', 1.6);
      }
    }
    const harbor = R.harbors?.[['vale', 'march', 'highlands', 'frontier', 'crown'][region]];
    if (harbor) {
      const w = harbor.water,
        d = harbor.dock;
      if (w.points) {
        const bank = w.points.slice(0, w.bankCount);
        // The tidal polygon remains the exact collision edge. Adjacent coastal
        // segments share one offset at every bend, including concave inlets.
        if (region === 1 || region === 2) {
          const normals = bank.slice(1).map((p, j) => {
            const dx = p.x - bank[j].x, dy = p.y - bank[j].y;
            const length = (Math.hypot(dx, dy) || 1) * (region === 2 ? -1 : 1);
            return { x: -dy / length, y: dx / length };
          });
          const joins = bank.map((p, j) => {
            const prev = normals[j - 1] || normals[0];
            const next = normals[j] || normals.at(-1);
            const divisor = Math.max(1, 1 + prev.x * next.x + prev.y * next.y);
            return { x: (prev.x + next.x) / divisor, y: (prev.y + next.y) / divisor };
          });
          const margin = (width, color) => {
            const edge = bank.map((p, j) => {
              const d = width * (1 + 0.12 * Math.sin(j * 1.73) + 0.08 * Math.cos(j * 0.83));
              return { x: p.x + joins[j].x * d, y: p.y + joins[j].y * d };
            });
            // Soften the dry margin only. Keep the first and last ends intact.
            const outer = [edge[0]];
            for (let j = 1; j < edge.length; j++) {
              const a = edge[j - 1], b = edge[j];
              for (const t of [0.17, 0.83])
                outer.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
            }
            outer.push(edge.at(-1));
            poly(bank.concat(outer.reverse()), color);
          };
          margin(61, region === 2 ? '#656843' : '#576647');
          margin(47, region === 2 ? '#777454' : '#6b6b4d');
          margin(22, region === 2 ? '#998864' : '#847b59');
        } else {
          for (let j = 1; j < bank.length; j++) {
            const a = bank[j - 1],
              b = bank[j],
              len = Math.hypot(b.x - a.x, b.y - a.y),
              nx = ((region === 2 ? 1 : -1) * (b.y - a.y)) / len,
              ny = ((region === 2 ? -1 : 1) * (b.x - a.x)) / len;
            poly(
              [a, b, { x: b.x + nx * 62, y: b.y + ny * 62 }, { x: a.x + nx * 62, y: a.y + ny * 62 }],
              '#716e4f',
            );
            poly(
              [a, b, { x: b.x + nx * 24, y: b.y + ny * 24 }, { x: a.x + nx * 24, y: a.y + ny * 24 }],
              '#8a8060',
            );
          }
        }
        poly(w.points, '#426e70');
        const deep = w.points.map((p, j) =>
          j < w.bankCount
            ? {
                x: Math.max(0, Math.min(size, p.x + (region === 2 ? -35 : 30))),
                y: Math.min(size, p.y + 28),
              }
            : p,
        );
        ctx.save();
        ctx.beginPath();
        w.points.map(screen).forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.clip();
        poly(deep, '#355d66');
        ctx.restore();
        // Raised timber follows the last leg through the coastal marsh.
        const walks = (harbor.boardwalk || [])
          .slice(1)
          .map((p, j) => [harbor.boardwalk[j].x, harbor.boardwalk[j].y, p.x, p.y]);
        for (const [ax, ay, bx, by] of walks) {
          const dx = bx - ax,
            dy = by - ay,
            len = Math.hypot(dx, dy),
            nx = -dy / len,
            ny = dx / len;
          poly(
            [
              { x: ax + nx * 31, y: ay + ny * 31 },
              { x: bx + nx * 31, y: by + ny * 31 },
              { x: bx - nx * 31, y: by - ny * 31 },
              { x: ax - nx * 31, y: ay - ny * 31 },
            ],
            '#786748',
          );
          const at = (t, side) => ({
            x: ax + dx * t + nx * side,
            y: ay + dy * t + ny * side,
          });
          const count = Math.ceil(len / 16);
          for (let j = 0; j < count; j++) {
            const t = j / count, end = (j + 1) / count;
            poly([at(t, -30), at(end, -30), at(end, 30), at(t, 30)],
              ['#99805c', '#907652', '#997c54'][j % 3]);
            line(at(t, -30), at(t, 30), '#574733', 1.25);
            line(at(t + 0.12 / count, -30), at(t + 0.12 / count, 30), '#baa278', 0.9);
            for (const side of [-24, 24]) {
              const p = screen(at((t + end) / 2, side));
              ctx.fillStyle = '#544535';
              ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6);
            }
          }
          for (const side of [-30, 30]) {
            line(at(0, side), at(1, side), '#493a2c', 4);
            line(at(0, side), at(1, side), '#a58b63', 2);
            for (let j = 0; j < count; j += 5) {
              const p = screen(at(j / count, side));
              ctx.fillStyle = '#493a2c';
              ctx.fillRect(p.x - 3, p.y - 8, 6, 11);
              ctx.fillStyle = '#b19b75';
              ctx.fillRect(p.x - 2, p.y - 8, 4, 3);
            }
          }
        }
      } else strip('water', w.x1, w.x2, w.y1, w.y2);
      art_shortpier(ctx,screen,d,region)
    }
    if (region === 4) {
      rect(430, 810, 430, 720, '#9b8ba044');
      rect(450, 790, 450, 700, '#71647d');
      for (let x = 450; x <= 790; x += 40) line({ x, y: 450 }, { x, y: 700 }, '#b7a4b644', 1);
      for (let y = 450; y <= 700; y += 40) line({ x: 450, y }, { x: 790, y }, '#b7a4b644', 1);
      for (const y of [450, 700]) line({ x: 450, y }, { x: 790, y }, '#b5a081', 2);
    }
    if (region === 4) {
      // Build the visible edge from staggered ledges, then let the existing
      // roads and civic paving cover the cuts where they cross the shelf.
      const shoulder = [
        { x: 765, y: 345 },
        { x: 855, y: 300 },
        { x: 1008, y: 332 },
        { x: 1090, y: 395 },
        { x: 1062, y: 427 },
        { x: 980, y: 451 },
        { x: 915, y: 445 },
        { x: 842, y: 414 },
      ];
      if (!outsideScreen(shoulder.map(screen), bounds, 60)) {
        poly(shoulder, '#292633');
        poly([
          ...shoulder.slice(0, 4),
          { x: 1001, y: 427 },
          { x: 920, y: 429 },
          { x: 852, y: 402 },
        ], '#393340');
        poly([
          { x: 815, y: 350 },
          { x: 863, y: 321 },
          { x: 987, y: 346 },
          { x: 1025, y: 378 },
          { x: 974, y: 392 },
          { x: 866, y: 374 },
        ], '#514959');
        for (const [x, y, dx, dy] of [
          [849, 399, -7, 14],
          [896, 420, -4, 14],
          [949, 429, -2, 17],
          [1004, 426, 5, 15],
          [1042, 413, 8, 15],
        ]) line({ x, y }, { x: x + dx, y: y + dy }, '#655966', 1.3);
      }
      if (!omitTerrainMotion) crownTerrainMotion(visible, line, time);
    }
    for (const p of R.terrain[region]) {
      const kind = p.kind || 'cliff';
      if (kind === 'orrery') {
        // The existing walkable court doubles as an engraved survey
        // instrument. The inlay stays flush with the original approaches.
        const point = (dx, dy) => ({ x: p.x + dx, y: p.y + dy });
        const rim = [
          [-116, -144], [116, -144], [144, -116], [144, 116],
          [116, 144], [-116, 144], [-144, 116], [-144, -116],
        ];
        const perimeter = rim.map(([x, y]) => point(x, y));
        if (outsideScreen(perimeter.map(screen), bounds, 100)) continue;
        poly(perimeter, '#39313d');
        poly(rim.map(([x, y]) => point(x * 0.93, y * 0.93)), '#756a78');
        for (const radius of [82, 105, 117]) {
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const angle = (i * Math.PI) / 8;
            const vertex = screen(point(radius * Math.cos(angle), radius * Math.sin(angle)));
            if (i === 0) ctx.moveTo(vertex.x, vertex.y);
            else ctx.lineTo(vertex.x, vertex.y);
          }
          ctx.closePath();
          ctx.strokeStyle = radius === 105 ? '#c6a875' : '#a396a5';
          ctx.lineWidth = radius === 105 ? 2 : 1;
          ctx.stroke();
        }
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const along = (distance, across = 0) =>
            point(dx * distance - dy * across, dy * distance + dx * across);
          line(along(62), along(131), '#c6a875', 2);
          poly([along(130), along(111, 7), along(115), along(111, -7)], '#dfc68c');
        }
        continue;
      }
      if (kind === 'fountain') continue; // Depth-sorted civic masonry is painted as a prop.
      if (kind === 'grain-silo') {
        // Compacted loading apron is walkable; the smaller silo body blocks.
        poly(
          [
            { x: p.x - 130, y: p.y - 70 },
            { x: p.x + 100, y: p.y - 95 },
            { x: p.x + 130, y: p.y + 50 },
            { x: p.x + 40, y: p.y + 140 },
            { x: p.x - 110, y: p.y + 100 },
          ],
          '#91836a55',
        );
        continue;
      }
      if (kind === 'rain-pools') {
        if (region === 0 && p.wetland && R.greenwoodLayout?.version === 2) {
          // One hydraulic composition: paint *all* earth rims first, then all
          // water surfaces. Per-shape rim/interior painting used to overdraw
          // connected channels at the pond, wheel and river confluence.
          for (let index = 0; index < p.pools.length; index++) {
            const pool = p.pools[index],
              rim = pool.points.map((q,i) => {
                const stream=index===1||index===4;
                const c=stream?pool.points[pool.points.length-1-i]:pool;
                const k=stream ? .22+.07*Math.sin(i*1.6):index===0 ? .08+.025*Math.cos(i*.8):.055;
                return {x:q.x+(q.x-c.x)*k,y:q.y+(q.y-c.y)*k};
              });
            if(index===1||index===4||index===0){
              poly(rim,'#6d7653');
              poly(pool.points.map((q,i)=>({x:(q.x+rim[i].x)/2,y:(q.y+rim[i].y)/2})),'#958765');
              continue;
            }
            if (index === 3) {
              // The tailrace is one continuous water surface with the river.
              // Its earthy outer rim stops at the *real* western riverbank,
              // instead of making a triangular wedge over the flowing river.
              // Clip the visual rim only; the identical source water polygon
              // continues to own navigation/collision at the confluence.
              const lo = Math.max(0, pool.y - pool.ry - 30),
                hi = Math.min(size, pool.y + pool.ry + 30),
                land = [{ x: 0, y: lo }];
              for (let y = lo; y < hi; y += 16) land.push({ x: R.channelBanks(0, y)[0], y });
              land.push({ x: R.channelBanks(0, hi)[0], y: hi }, { x: 0, y: hi });
              ctx.save();
              ctx.beginPath();
              land.map(screen).forEach((v, j) => (j ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)));
              ctx.closePath();
              ctx.clip();
              poly(rim, '#68745b');
              ctx.restore();
            } else poly(rim, pool.shallow ? '#71806a' : '#68745b');
          }
          for(const pool of p.pools)poly(pool.points,'#517e79');
          for(const index of [1,4,0,2,3]){
            const pool=p.pools[index];
            if(index===0)continue;
            if(index>1&&index<4){poly(pool.points,'#397783');continue}
            const inner=pool.points.map((q,i)=>{
              const b=pool.points[pool.points.length-1-i],k=.11+.04*Math.sin(i*.84);
              return {x:q.x+(b.x-q.x)*k,y:q.y+(b.y-q.y)*k};
            });
            poly(inner,'#40757a');
          }
          const pond=p.pools[0];
          for(let j=0;j<3;j++){
            const shape=pond.points.map(({x,y},i)=>{
              const k=[.935,.81,.62][j]+.035*Math.sin(i*.49+j);
              return {x:904+j*6+(x-904)*k,y:1264+j*8+(y-1264)*k}
            });
            poly(shape,['#40787a','#376f7b','#316875'][j]);
          }
          // Merge the tailrace end cap into the river. Hints of current bend downstream.
          let edge=R.channelBanks(0,1550)[0];
          poly([{x:edge+9,y:1515},{x:edge+49,y:1515},{x:edge+49,y:1595},{x:edge+23,y:1595},{x:edge+7,y:1554}],'#397783');
          for(let [x,y,k] of [[1395,1529,'sedge'],[1400,1533,'stone'],[1404,1578,'sedge'],[1386,1585,'thicket']]){
            const q=screen({x,y});greenPlant(ctx,q.x,q.y,x,k)
          }
          waterside(ctx,screen,visible,false);
          continue;
        }
        for (const pool of p.pools) {
          const rim = pool.points.map((q) => ({
            x: pool.x + (q.x - pool.x) * 1.075,
            y: pool.y + (q.y - pool.y) * 1.035,
          }));
          poly(rim, p.wetland ? '#797752' : '#767663');
          poly(pool.points, '#426d71');
          poly(
            pool.points.map((q) => ({
              x: pool.x + (q.x - pool.x) * 0.81,
              y: pool.y + (q.y - pool.y) * 0.87,
            })),
            '#355c65',
          );
          for (const j of p.wetland ? [] : [2, 9, 18, 25]) {
            const q = pool.points[j],
              side = q.x < pool.x ? -1 : 1,
              x = q.x + side * 6,
              y = q.y;
            poly(
              [
                { x: x - 8, y: y - 4 },
                { x: x + 3, y: y - 9 },
                { x: x + 10, y: y + 1 },
                { x: x - 1, y: y + 7 },
              ],
              '#898b76',
            );
            line({ x: x - 5, y: y - 3 }, { x: x + 2, y: y - 5 }, '#b1b09a', 1);
          }
          const tufts = region === 3
            ? (pool.phase < 1 ? [4,5,12,16,19,21,26] : [1,5,11,13,17,21,22,28])
            : [Math.floor(pool.points.length * .16), Math.floor(pool.points.length * .66)];
          for (const j of tufts) {
            const q = pool.points[j],
              foot = screen({ x: q.x + ((region === 3 ? q.x > pool.x : j === 5) ? 10 : -12), y: q.y });
            for (let n = 0; n < 4; n++) {
              ctx.strokeStyle = n % 2 ? '#7e9470' : '#657f5b';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(foot.x + n * 3, foot.y + 2);
              ctx.quadraticCurveTo(
                foot.x + n * 4 - 2,
                foot.y - 9,
                foot.x + n * 4 - 4,
                foot.y - 14 - (n % 3) * 4,
              );
              ctx.stroke();
            }
          }
        }
        continue;
      }

      if (p.r) {
        if (viewport) {
          const q = screen(p),
            rx = p.r * 0.76 * Math.SQRT2 + 24,
            ry = p.r * 0.27 * Math.SQRT2 + 24;
          if (
            q.x + rx < -160 ||
            q.x - rx > bounds.width + 160 ||
            q.y + ry < -160 ||
            q.y - ry > bounds.height + 160
          )
            continue;
        }
        const circle = (r) =>
            Array.from({ length: 48 }, (_, n) => {
              const a = (n * Math.PI) / 24;
              return { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
            }),
          water = kind === 'water';
        if (water && region === 1) {
          marches.shallows(poly, line, p);
        } else {
          poly(circle(p.r + 6), water ? '#70816a' : kind === 'obsidian' ? '#625568' : '#827b68');
          poly(circle(p.r), water ? '#315f6c' : kind === 'obsidian' ? '#302f39' : '#514b46');
          poly(
            circle(p.r - 12),
            water ? '#397783' : kind === 'obsidian' ? '#403b4d' : '#645d52',
            water
              ? null
              : kind === 'obsidian'
                ? 'terrain:rock:obsidian'
                : 'terrain:rock:cliff-ravine',
          );
          for (let n = 0; n < 12; n++) {
            const a = (n * Math.PI) / 6,
              r = p.r - 7,
              q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
            if (!visible(q)) continue;
            poly(
              [
                q,
                {
                  x: p.x + Math.cos(a + 0.13) * (r - 10 - (n % 3) * 5),
                  y: p.y + Math.sin(a + 0.13) * (r - 10 - (n % 3) * 5),
                },
                { x: p.x + Math.cos(a + 0.25) * r, y: p.y + Math.sin(a + 0.25) * r },
              ],
              water ? '#65796a88' : kind === 'obsidian' ? '#82709266' : '#aba18a77',
            );
          }
        }
        if (water && region !== 1 && !omitTerrainMotion)
          for (let j = 0; j < 4; j++) {
            const y = p.y + (j - 1.5) * p.r * 0.3,
              x = p.x - p.r * 0.25 + Math.sin(time * 0.8 + j) * 5;
            line({ x, y }, { x: x + p.r * 0.45, y: y + 5 }, '#b4d4c388', 1);
          }
        else if (!water || region !== 1)
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 3)
            line(
              { x: p.x + Math.cos(a) * p.r * 0.2, y: p.y + Math.sin(a) * p.r * 0.2 },
              { x: p.x + Math.cos(a + 0.2) * p.r * 0.7, y: p.y + Math.sin(a + 0.2) * p.r * 0.7 },
              kind === 'obsidian' ? '#b49dcc88' : '#aea08988',
              1.3,
            );
      } else {
        const segment = (lo, hi) => {
          if (p.industrial) {
            // Contained heat raceways: a masonry end wall on every closed
            // segment, protected dry work aprons and regular exchanger ties.
            rect(p.x1 - 95, p.x2 + 95, lo - 45, hi + 45, '#74697955');
            rect(p.x1 - 17, p.x2 + 17, lo - 18, hi + 18, '#302d36');
            rect(p.x1 - 11, p.x2 + 11, lo - 12, hi + 12, '#8d7b7d');
          }
          strip(kind, p.x1, p.x2, lo, hi);
          if (p.industrial) {
            for (const x of [p.x1 - 8, p.x2 + 8]) {
              line({ x, y: lo - 8 }, { x, y: hi + 8 }, '#b7a199', 3);
              for (let y = lo + 20; y < hi; y += 65)
                line({ x: x - 6, y }, { x: x + 6, y }, '#413943', 3);
            }
            for (const y of [lo - 8, hi + 8])
              line({ x: p.x1 - 9, y }, { x: p.x2 + 9, y }, '#c1a18b', 4);
          }
        };
        let at = p.y1;
        for (const [lo, hi] of p.gaps || []) {
          segment(at, lo);
          at = hi;
        }
        segment(at, p.y2);
      }
    }
    if (region === 3) frontierBanks(ctx, screen, bounds);
    if (!omitTerrainMotion) paintSurface(ctx, surfaceMotion(region, screen, bounds, time));
    for (const d of inheritedDecks) {
      rect(d.x1, d.x2, d.y1, d.y2, '#413d47');
      rect(d.x1 + 6, d.x2 - 6, d.y1 + 6, d.y2 - 6, '#928797');
      for (let y = d.y1 + 12; y < d.y2; y += 35)
        line({ x: d.x1 + 7, y }, { x: d.x2 - 7, y }, '#5c5265', 1);
      for (const y of [d.y1 + 4, d.y2 - 4]) line({ x: d.x1, y }, { x: d.x2, y }, '#c3ac94', 3);
    }
    ctx.restore();
    if (region === 0) { art_kennel.ground(ctx, screen); GreenwoodLandscape.drawEstateGround(ctx,screen,props); }
  }
  // The deck shares the road plane. Low coping and shaded faces carry depth.
  // Palette order: deck, shadow, support, fascia, cap, lip, outline.
  const crossingColors = {
    marsh: ['#927e5e', '#6a5742', '#77634a', '#836d4e', '#9f8964', '#b29d76', '#554738'],
    granite: ['#928f7e', '#68665a', '#74715f', '#827f6b', '#a39f89', '#b7b196', '#565448'],
    timber: ['#9b7b56', '#695039', '#795d40', '#876947', '#a5855d', '#b8996e', '#564331'],
    sandstone: ['#907966', '#655345', '#735e4d', '#826b57', '#a18a72', '#b29c81', '#55473d'],
    basalt: ['#797582', '#514d5d', '#615c69', '#6c6673', '#898491', '#9d98a4', '#474352'],
  };

  function crossingSpan(ctx, screen, west, east, lo, hi, stone, materials, region) {
    const inset = region === 1 ? 9 : 16;
    const x0 = west - inset - (region === 0 && stone ? 13 : 0),
      x1 = east + inset + (region === 0 && stone ? 5 : 0),
      L = x1 - x0;
    const box = (a, b, c, d, color) => {
      const points = [
        { x: a, y: c },
        { x: b, y: c },
        { x: b, y: d },
        { x: a, y: d },
      ];
      ctx.fillStyle = color;
      ctx.beginPath();
      points.map(screen).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      return points;
    };
    const causeway = region === 1;
    const colors = causeway ? crossingColors.marsh
      : region === 2 ? (stone ? crossingColors.granite : crossingColors.timber)
      : region === 3 ? crossingColors.sandstone
      : region === 4 ? crossingColors.basalt : [];
    const [deck, shadow, support, fascia, cap, lip, outline] = colors;
    const trim = stone ? ['#c8bfa3', '#ada790', '#b5b098', '#c0ae94', '#aba5ac'][region] : '#c19a6d';
    const base = stone ? '#958e76' : '#a6825f';
    const ink = stone ? '#504e48' : '#4b3929';
    // The long lake crossing has three intermediate supports. Align each
    // pair of caps with its support without changing the walkable surface.
    const piers = causeway ? [x0 + L / 4, x0 + L / 2, x0 + 3 * L / 4] : [];
    // Project the shallow trim using the deck basis (0.76 pixels per world unit).

    function surround(before) {
      const scale = (screen({x:x0+100,y:lo}).x-screen({x:x0,y:lo}).x)/76;
      const face=(color,...verts)=>{
        ctx.beginPath();
        verts.forEach(([x,y,h],i)=>{
          const p=screen({x,y});
          ctx[i?'lineTo':'moveTo'](p.x,p.y-h*scale);
        });
        ctx.closePath();ctx.fillStyle=color;ctx.fill();
      };
      const slab=(a,b,c,d,h,col)=>face(col,[a,c,h],[b,c,h],[b,d,h],[a,d,h]);
      const prism=(a,b,c,d,z,h,col,front,end)=>{
        face(end,[b,c,z],[b,d,z],[b,d,h],[b,c,h]);
        face(front,[a,d,z],[b,d,z],[b,d,h],[a,d,h]);
        slab(a,b,c,d,h,col);
      };
      const shade='#19262739',dark=shadow ?? (stone?'#69644f':'#654c36'),light=lip ?? (stone?'#c5bb99':'#c89f75');
      const depth=5;
      if(before){
        slab(west+6,east-6,lo+4,hi+6,-depth-1,shade);
        face(shadow ?? (stone?'#746e5a':'#795a40'),[x0+2,hi,0],[x1-2,hi,0],[x1-2,hi,-depth],[x0+2,hi,-depth]);
        for (const x of [x0 + 2, ...piers.map((p) => p - 10), x1 - 22]) {
          prism(x,x+20,hi-2,hi+6,-depth-4,-1,dark,support ?? (stone?'#807960':'#866446'),dark);
          slab(x,x+20,hi,hi+6,-1,cap ?? trim);
        }
        return;
      }
      for(const side of [-1,1]){
        const c=side<0?lo-3:hi-5,d=c+8,h=2.8;
        slab(x0,x1,c+2,d+3,0,'#34271521');
        const n = causeway ? 12 : stone ? 7 : 3;
        for(let i=0;i<n;i++){
          const a=x0+i*L/n,b=a+L/n;
          prism(a,b,c,d,-1,h,dark,fascia ?? (stone?'#827961':'#8b6849'),dark);
          slab(a+.6,b-.6,c+.4,d-.45,h,cap ?? (stone?(i%2?'#a69d80':'#b0a68b'):'#ad855e'));
          slab(a+1,b-1,c+.5,c+1.8,h,light);
        }
        for (const x of [x0 + 5, ...piers, x1 - 5]) {
          const m=4.6,top=5;
          prism(x-m,x+m,c+4-m,c+4+m,0,top,cap ?? trim,fascia ?? (stone?'#898069':'#906b49'),dark);
          prism(x-m-1,x+m+1,c+3-m,c+5+m,top-2,top+1,cap ?? (stone?'#b7ab8c':'#b98f67'),fascia ?? (stone?'#9c9276':'#9b7352'),dark);
          slab(x-m,x+m,c+3-m,c+4.5-m,top+1,light);
          if(!stone)slab(x-1.5,x+1.5,c+2.5,c+5.5,top+1,dark);
        }
      }
    }
    surround(true);
    box(x0 - 1, x1 + 1, lo - 1, hi + 1, outline ?? ink);
    const points = box(x0, x1, lo + 2, hi - 2, deck ?? base);
    if (!stone) materials?.paint(ctx, 'terrain:bridge:wood-grain', screen, points, Math.PI / 2);
    const rows = stone ? 3 : 1,
      step = L / Math.round(L / (stone ? 38 : 16));
    for (let j = 0; j < rows; j++) {
      const a = lo + 6 + (j * (hi - lo - 12)) / rows,
        b = lo + 6 + ((j + 1) * (hi - lo - 12)) / rows;
      if (j) box(x0, x1, a - 1, a + 1, '#453d354d');
      for (let k = 0; k * step < L; k++) {
        const x = x0 + k * step + (j % 2) * step * 0.5;
        if (x >= x1 - 0.01) break;
        box(
          x,
          Math.min(x1, x + step),
          a,
          b,
          ['#ffedc80a', '#3522170b', '#ffefd012', '#321f1506'][(k + j * 3) % 4],
        );
        if (x > x0) box(x - 1, x + 1, a, b, stone ? '#403d3959' : '#49332685');
        if (!stone) for (let y of [lo + 10, hi - 12]) box(x + 4, x + 6, y, y + 2, '#665039');
      }
    }
    for (let y of [lo + 1, hi - 6]) {
      box(x0, x1, y, y + 5, trim);
      box(x0, x1, y + 1, y + 2, stone ? '#f2e6cb80' : '#e0c394');
      for (let x = x0 + 32; x < x1 - 3; x += stone ? 32 : 65) box(x, x + 1.6, y, y + 5, ink);
    }
    for (let x of [x0, x1 - 3]) box(x, x + 3, lo + 4, hi - 4, support ?? (stone ? '#777366' : '#705338'));
    surround(false);
  }
  function bridges(ctx, screen, region = 0, materials = null, viewport = null) {
    let {
        bounds: [x1, x2],
        gaps,
      } = R.barriers[region],
      stone = region >= 2;
    const polygon = (points, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach((q, j) => {
        const p = screen(q);
        j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fill();
      if (!stone && color === '#b49468')
        materials?.paint(ctx, 'terrain:bridge:wood-grain', screen, points, Math.PI / 2);
    };
    const line = (a, b, color, width = 1) => {
      a = screen(a);
      b = screen(b);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    ctx.save();

    if (region === 1) {
      // Short low plank crossing on the existing Reedport road alignment.
      const at = (t, w) => ({ x: 710 + 200 * t - 0.66 * w, y: 1475 + 180 * t + 0.743 * w });
      const span = (lo, hi, w, color) =>
        polygon([at(lo,-w), at(hi,-w), at(hi,w), at(lo,w)], color);
      span(-0.015, 1.035, 39, '#493e32');
      for (let j = 0; j < 20; j++) {
        const t = j / 20;
        span(t, t + 0.048, 37, ['#987d58','#a1855c','#907451'][j % 3]);
        line(at(t, -37), at(t, 37), '#5b4a37', 1.1);
        if (j % 3 === 1) line(at(t + 0.02, -15), at(t + 0.02, 20), '#c5ab7b88', 1);
      }
      for (const side of [-1, 1]) {
        const w = 36 * side;
        line(at(0,w), at(1,w), '#493e32', 5);
        line(at(0,w), at(1,w), '#b19a6d', 2.5);
        for (const t of [0.04, 0.35, 0.66, 0.96]) {
          const q = screen(at(t,w));
          ctx.fillStyle = '#6e573e';
          ctx.strokeStyle = '#34372c';
          ctx.lineWidth = 1;
          ctx.fillRect(q.x-3.5,q.y-8,7,12);
          ctx.strokeRect(q.x-3.5,q.y-8,7,12);
          ctx.fillStyle = '#c5ab7b';
          ctx.fillRect(q.x-3,q.y-8,6,2);
        }
      }
    }
    for (const [lo, hi] of gaps) {
      if (region === 0 && R.greenwoodLayout?.version === 2) {
        [x1, x2] = R.channelBanks(0, (lo + hi) / 2);
        stone = lo < R.greenwoodLayout.anchors.south.y - 100;
      }
      if (region === 3) {
        const shores=[frontierShore(lo),frontierShore((lo+hi)/2),frontierShore(hi)];
        x1=Math.min(...shores.map(s=>s[0]))-10;
        x2=Math.max(...shores.map(s=>s[1]))+10;
      }
      if (region === 2) {
        [x1, x2] = R.channelBanks(2, (lo + hi) / 2);
        stone = lo < 1100;
      }
      if (
        viewport &&
        outsideScreen(
          [
            { x: x1 - 30, y: lo - 24 },
            { x: x2 + 30, y: lo - 24 },
            { x: x1 - 30, y: hi + 24 },
            { x: x2 + 30, y: hi + 24 },
          ].map(screen),
          viewport,
          160,
        )
      )
        continue;
      crossingSpan(ctx, screen, x1, x2, lo, hi, stone, materials, region);
      if (region === 0 && stone) {
        // A low timber stand on the bank. Keep the samples clear of the deck.
        const base = screen(R.millBridgeDisplay);
        ctx.save();
        ctx.translate(base.x, base.y);
        ctx.fillStyle = '#252e2455';
        ctx.beginPath();
        ctx.ellipse(0, 3, 23, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3f3529';
        ctx.lineWidth = 1.3;
        const plank = (x,y,w,h,fill) => {
          ctx.fillStyle = fill;
          ctx.fillRect(x,y,w,h);
          ctx.strokeRect(x,y,w,h);
        };
        for (const x of [-19,15]) plank(x,-13,4,17,'#947045');
        plank(-22,-16,44,7,'#956b40');
        plank(-22,-25,44,14,'#c59b62');
        plank(-20,-23,40,10,'#4d4141');
        for (const x of [-14,-6,6,14]) {
          ctx.fillStyle = x < 0 ? '#c54c4c' : '#48a382';
          ctx.beginPath();
          ctx.moveTo(x-4,-20); ctx.lineTo(x,-24); ctx.lineTo(x+4,-20); ctx.lineTo(x,-16);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f6e7bc';
          ctx.fillRect(x-1,-22,2,2);
        }
        ctx.fillStyle = '#e2b35f'; ctx.fillRect(-17,-16,12,2);
        ctx.fillStyle = '#ccd4ca'; ctx.fillRect(5,-16,12,2);
        ctx.restore();
      }
    }
    if (region === 0 && R.greenwoodLayout?.version === 2) {
      // Mill service geometry is owned by the current region layout. The
      // culvert is a dirt road over a creek, not another stone bridge.
      // The timber crossing is much smaller than either named river bridge.
      for (const deck of [
        R.greenwoodLayout.creekCulvert,
        R.greenwoodLayout.woodlandCulvert,
        R.greenwoodLayout.millBridge,
      ]) {
        if (!deck) continue;
        const a = deck.from, b = deck.to,
          length = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          tx = (b.x - a.x) / length, ty = (b.y - a.y) / length,
          nx = -ty, ny = tx,
          half = deck.width / 2,
          culvert = deck.kind === 'stone-culvert';
        if (viewport && outsideScreen([a,b].map(screen), viewport, 130)) continue;
        const corners = (w, ext = 0) => [
          { x: a.x + nx*w - tx*ext, y: a.y + ny*w - ty*ext },
          { x: b.x + nx*w + tx*ext, y: b.y + ny*w + ty*ext },
          { x: b.x - nx*w + tx*ext, y: b.y - ny*w + ty*ext },
          { x: a.x - nx*w - tx*ext, y: a.y - ny*w - ty*ext },
        ];
        if (culvert) {
          // Keep the continuous earthen road already drawn below. Only the
          // headwalls and water belong to this pass, including the oblique lane.
          const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          const flowAcross = deck.flow ? deck.flow.x * nx + deck.flow.y * ny : 0;
          const flowX = flowAcross ? deck.flow.x / flowAcross : nx;
          const flowY = flowAcross ? deck.flow.y / flowAcross : ny;
          const shoulder = half + (deck.flow ? 2 : 7);
          for (const side of [-1, 1]) {
            const bank = (u, v) => ({
              x: mid.x + tx * u + side * (shoulder * flowX + v * nx),
              y: mid.y + ty * u + side * (shoulder * flowY + v * ny),
            });
            const block = (u, v, w, d, color) =>
              polygon([bank(u,v), bank(u+w,v), bank(u+w,v+d), bank(u,v+d)], color);
            block(-21, 0, 42, 12, '#294746');
            block(-17, 10, 34, 5, '#345d5b');
            for (const sign of [-1, 1]) {
              const u = sign < 0 ? -32 : 20;
              block(u, -3, 12, 16, '#584f3c');
              block(u+1, -2, 10, 12, '#a18e6c');
              line(bank(u+1, -2), bank(u+1, 10), '#ddc79f', 1.3);
              line(bank(u, 5), bank(u+11, 5), '#6d604c', 1);
            }
            block(-30, -5, 60, 6, '#635944');
            ctx.save();
            ctx.translate(0, -3);
            for (let j = 0; j < 5; j++) {
              const u = -30 + 12 * j;
              block(u, -6, 11.4, 5.6, j % 2 ? '#bcaa85' : '#cdbc98');
              line(bank(u, -6), bank(u+11, -6), '#e1d2ae', 1);
            }
            ctx.restore();
            line(bank(-8, 13), bank(3, 13), '#88b0a2', 1);
          }
          continue;
        }
        // A low timber deck with visible edges, plank rhythm and dry-bank
        // abutments. The deep millrace remains impassable away from this deck.
        const deckPoint = (t, offset) => ({
          x: a.x + tx*length*t + nx*offset, y: a.y + ty*length*t + ny*offset,
        });
        ctx.save();
        ctx.translate(0, 4);
        polygon(corners(half + 5, 1), '#483726');
        ctx.restore();
        polygon(corners(half + 5, 1), '#624932');
        for(let i=0;i<9;i++){
          const l=i/9,r=(i+1)/9;
          polygon([deckPoint(l,-half),deckPoint(l,half),deckPoint(r,half),deckPoint(r,-half)],
            ['#af865b','#ba9364','#a88258'][i%3]);
          line(deckPoint(l,-half),deckPoint(l,half),'#654932',1.2);
          line(deckPoint(l+.018,-half),deckPoint(l+.018,half),'#d4af7a',.8);
          for(const side of [-1,1]){
            const p=screen(deckPoint(l+.05,side*(half-6)));
            ctx.fillStyle='#514330';
            ctx.fillRect(p.x-1,p.y-1,2,2);
          }
        }
        for(const side of [-1,1]){
          const edge=t=>deckPoint(t,side*(half+2));
          line(edge(0),edge(1),'#57442e',6);
          line(edge(0),edge(1),'#c59e69',3);
          for(const t of [.05,.95]){
            const q=screen(edge(t));
            ctx.fillStyle='#5e4833';ctx.fillRect(q.x-3,q.y-9,6,12);
            ctx.fillStyle='#aa865c';ctx.fillRect(q.x-2,q.y-8,3,10);
            ctx.fillStyle='#dfc18b';ctx.fillRect(q.x-3,q.y-10,6,3);
          }
        }
        for (const bank of [a,b]) {
          line({ x:bank.x+nx*(half+5), y:bank.y+ny*(half+5) },
            { x:bank.x-nx*(half+5), y:bank.y-ny*(half+5) },
            '#847a64', 2.4);
        }
      }
    }
    ctx.restore();
  }
  function dungeonLayout(id, size = 1470) {
    if (R.dungeonArchitecture?.[id]) return R.dungeonArchitecture[id];
    if (R.treasuryArchitecture?.[id]) return R.treasuryArchitecture[id];
    const wall = R.dungeonWalls[id];
    if (!wall) return null;
    return {
      walkable: [{ bounds: [40, size - 40, 40, size - 40] }],
      partitions: [{ x1: wall[0], x2: wall[1], y1: 120, y2: 1260, axis: 'y', gaps: wall[2] }],
    };
  }
  function dungeonFloorPath(ctx, screen, id, size) {
    const layout = dungeonLayout(id, size);
    ctx.beginPath();
    for (const {
      bounds: [x1, x2, y1, y2],
    } of layout?.walkable || []) {
      const ps = [
        { x: x1, y: y1 },
        { x: x2, y: y1 },
        { x: x2, y: y2 },
        { x: x1, y: y2 },
      ].map(screen);
      ps.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
    }
  }
  const dungeonEdgeCache = new Map();
  function dungeonEdges(id, size) {
    const key = id + ':' + size;
    if (dungeonEdgeCache.has(key)) return dungeonEdgeCache.get(key);
    const bounds = (dungeonLayout(id, size)?.walkable || []).map((a) => a.bounds),
      xs = [...new Set(bounds.flatMap((b) => b.slice(0, 2)))].sort((a, b) => a - b),
      ys = [...new Set(bounds.flatMap((b) => b.slice(2)))].sort((a, b) => a - b),
      inside = (j, k) =>
        j >= 0 &&
        k >= 0 &&
        j < xs.length - 1 &&
        k < ys.length - 1 &&
        bounds.some(
          ([x1, x2, y1, y2]) =>
            (xs[j] + xs[j + 1]) / 2 > x1 &&
            (xs[j] + xs[j + 1]) / 2 < x2 &&
            (ys[k] + ys[k + 1]) / 2 > y1 &&
            (ys[k] + ys[k + 1]) / 2 < y2,
        ),
      edges = [];
    for (let j = 0; j < xs.length - 1; j++)
      for (let k = 0; k < ys.length - 1; k++) {
        if (!inside(j, k)) continue;
        const x1 = xs[j],
          x2 = xs[j + 1],
          y1 = ys[k],
          y2 = ys[k + 1];
        if (!inside(j, k - 1))
          edges.push([
            { x: x1, y: y1 },
            { x: x2, y: y1 },
          ]);
        if (!inside(j + 1, k))
          edges.push([
            { x: x2, y: y1 },
            { x: x2, y: y2 },
          ]);
        if (!inside(j, k + 1))
          edges.push([
            { x: x2, y: y2 },
            { x: x1, y: y2 },
          ]);
        if (!inside(j - 1, k))
          edges.push([
            { x: x1, y: y2 },
            { x: x1, y: y1 },
          ]);
      }
    dungeonEdgeCache.set(key, edges);
    return edges;
  }
  function dungeonArchitecture(ctx, screen, dungeonId = '', size) {
    if(dungeonId==='citadel') {
      citadelPainter ||= citadelArchitecture(R.citadelPlan);
      return citadelPainter(ctx,screen);
    }
    const layout = dungeonLayout(dungeonId, size);
    if (!layout) return;
    const greenwoodInterior =
      R.greenwoodLayout?.version === 2 && ['crypt', 'supply-vale'].includes(dungeonId);
    const palette =
      dungeonId === 'supply-highlands'
        ? { top: '#979a86', side: '#626658', edge: '#c7c4a4' }
        : dungeonId === 'supply-vale' && greenwoodInterior
          ? { top: '#9b987c', side: '#696e58', edge: '#c5bb92' }
          : dungeonId === 'abyss'
            ? { top: '#6f5b5d', side: '#463b3d', edge: '#a77a6b' }
            : dungeonId === 'crypt'
              ? { top: '#69565d', side: '#41343f', edge: '#bf9870' }
              : dungeonId === 'archive'
                ? { top: '#697978', side: '#3e5458', edge: '#9eb2ac' }
                : dungeonId === 'mine'
                  ? { top: '#797567', side: '#4b4a42', edge: '#a7a187' }
                  : { top: '#667078', side: '#3f484e', edge: '#9ba7aa' };
    const poly = (pts, fill, stroke, width = 1) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    };
    const block = (x1, x2, y1, y2) => {
      const rise =
          dungeonId === 'archive' ? 31 : dungeonId === 'supply-highlands'
            ? Math.max(x2 - x1, y2 - y1) <= 45
              ? 44
              : 30
            : greenwoodInterior
              ? 24
              : 0,
        top = [
          { x: x1, y: y1 },
          { x: x2, y: y1 },
          { x: x2, y: y2 },
          { x: x1, y: y2 },
        ].map((q) => {
          const p = screen(q);
          return { x: p.x, y: p.y - rise };
        }),
        drop = rise || 7;
      poly(
        [top[1], top[2], { x: top[2].x, y: top[2].y + drop }, { x: top[1].x, y: top[1].y + drop }],
        palette.side,
      );
      poly(
        [top[3], top[2], { x: top[2].x, y: top[2].y + drop }, { x: top[3].x, y: top[3].y + drop }],
        palette.side,
      );
      poly(top, palette.top, palette.edge, 1.7);
      for (const j of [1, 3]) {
        const a = top[j],
          b = top[2];
        ctx.strokeStyle = palette.edge + '55';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + 3);
        ctx.lineTo(b.x, b.y + 3);
        ctx.stroke();
      }

      if (dungeonId === 'archive' || dungeonId === 'supply-highlands' || greenwoodInterior) {
        // Masonry courses and staggered joints make the counting screens real built cover.
        for (const [a, b] of [
          [top[1], top[2]],
          [top[3], top[2]],
        ]) {
          for (const f of [1 / 3, 2 / 3]) {
            ctx.strokeStyle = '#3f493f99';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y + drop * f);
            ctx.lineTo(b.x, b.y + drop * f);
            ctx.stroke();
          }
          const length = Math.hypot(b.x - a.x, b.y - a.y),
            count = Math.max(1, Math.ceil(length / 42));
          for (let row = 0; row < 3; row++)
            for (let j = 1; j <= count; j++) {
              const t = (j - (row % 2) * 0.5) / count;
              if (t <= 0 || t >= 1) continue;
              const x = a.x + (b.x - a.x) * t,
                y = a.y + (b.y - a.y) * t;
              ctx.beginPath();
              ctx.moveTo(x, y + (drop * row) / 3);
              ctx.lineTo(x, y + (drop * (row + 1)) / 3);
              ctx.stroke();
            }
        }
        for (const p of top) {
          ctx.fillStyle = '#c5c9b1';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 1, 1.7, 1, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const seam = (a, b) => {
        a = screen(a);
        b = screen(b);
        a.y -= rise;
        b.y -= rise;
        ctx.strokeStyle = palette.side + '99';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      };
      if (x2 - x1 > y2 - y1)
        for (let x = x1 + 35; x < x2; x += 50) seam({ x, y: y1 + 4 }, { x, y: y2 - 4 });
      else for (let y = y1 + 35; y < y2; y += 50) seam({ x: x1 + 4, y }, { x: x2 - 4, y });
    };
    ctx.save();
    ctx.save();
    dungeonFloorPath(ctx, screen, dungeonId, size);
    ctx.clip();
    for (const s of layout.surfaces || []) {
      // The storehouse floor already includes the packed earth, unfinished bay and private rug.
      if (dungeonId === 'supply-vale' || dungeonId === 'archive') continue;
      const [x1, x2, y1, y2] = s.bounds;
      const color =
        s.kind === 'flooded'
          ? '#416d7888'
          : s.kind === 'earth'
            ? '#6e614e66'
            : dungeonId === 'supply-highlands'
              ? {
                  'hearth-rug': '#915d3b99',
                  'counting-slate': '#42534c66',
                  'private-rug': '#74574599',
                  'rider-mats': '#a0967066',
                }[s.kind] || '#887b6555'
              : '#887b6555';
      poly(
        [
          { x: x1, y: y1 },
          { x: x2, y: y1 },
          { x: x2, y: y2 },
          { x: x1, y: y2 },
        ].map(screen),
        color,
      );
      if (dungeonId === 'supply-highlands' && s.kind !== 'counting-slate') {
        const inset = 12;
        poly(
          [
            { x: x1 + inset, y: y1 + inset },
            { x: x2 - inset, y: y1 + inset },
            { x: x2 - inset, y: y2 - inset },
            { x: x1 + inset, y: y2 - inset },
          ].map(screen),
          '#00000000',
          '#c9b78e99',
          1.1,
        );
        for (let x = x1 + 35; x < x2 - 20; x += 45) {
          const p = screen({ x, y: y1 + 23 });
          poly(
            [
              { x: p.x, y: p.y - 2 },
              { x: p.x + 3, y: p.y },
              { x: p.x, y: p.y + 2 },
              { x: p.x - 3, y: p.y },
            ],
            '#cab88a99',
          );
        }
      }
      for (let y = y1 + 35; y < y2; y += 100)
        for (let x = x1 + 35; x < x2; x += 110) {
          const a = screen({ x, y }),
            b = screen({ x: x + 35, y: y + (s.kind === 'flooded' ? -8 : 9) });
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = s.kind === 'flooded' ? '#a2c3bf88' : '#b7a18077';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
    }
    ctx.restore();

    if (dungeonId === 'archive') archiveArt.rim(ctx, screen, dungeonEdges(dungeonId, size));
    else for (const [a, b] of dungeonEdges(dungeonId, size)) {
      const p = screen(a),
        q = screen(b);
      ctx.strokeStyle = palette.side;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 3);
      ctx.lineTo(q.x, q.y + 3);
      ctx.stroke();
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    for (const w of layout.partitions || []) {
      const gaps = [...(w.gaps || [])].sort((a, b) => a[0] - b[0]);
      if (w.axis === 'x') {
        let at = w.x1;
        for (const [lo, hi] of gaps) {
          if (lo > at) block(at, Math.min(lo, w.x2), w.y1, w.y2);
          at = Math.max(at, hi);
        }
        if (at < w.x2) block(at, w.x2, w.y1, w.y2);
      } else {
        let at = w.y1;
        for (const [lo, hi] of gaps) {
          if (lo > at) block(w.x1, w.x2, at, Math.min(lo, w.y2));
          at = Math.max(at, hi);
        }
        if (at < w.y2) block(w.x1, w.x2, at, w.y2);
      }
    }
    ctx.restore();
  }
  // One bounded presentation-only display list: retain world geometry, never pixels,
  // actor state or projected coordinates. Mutable saved roads and bridge definitions
  // are compared numerically before reuse, rather than relying on their identities.
  let roadCache = null;
  function roadCacheMatches(paths, region, barrier) {
    const item = roadCache;
    if (!item || item.region !== region || item.paths.length !== paths.length) return false;
    for (let i = 0; i < paths.length; i++) {
      const path = paths[i],
        saved = item.paths[i];
      if (path.length !== saved.length) return false;
      for (let j = 0; j < path.length; j++)
        if (path[j].x !== saved[j][0] || path[j].y !== saved[j][1]) return false;
    }
    if (barrier.bounds.length !== item.bounds.length || barrier.gaps.length !== item.gaps.length)
      return false;
    for (let i = 0; i < barrier.bounds.length; i++)
      if (barrier.bounds[i] !== item.bounds[i]) return false;
    for (let i = 0; i < barrier.gaps.length; i++) {
      if (barrier.gaps[i].length !== item.gaps[i].length) return false;
      for (let j = 0; j < barrier.gaps[i].length; j++)
        if (barrier.gaps[i][j] !== item.gaps[i][j]) return false;
    }
    return true;
  }
  // Soften angular bends inside the existing road width. Retain junctions,
  // fixed crossing ends and the dry landing at the start of the boardwalk.
  function marchRoadLine(path) {
    const out = [];
    for (let j = 0; j < path.length; j++) {
      const p = path[j], a = path[j-1], b = path[j+1];
      if (!a || !b || (p.x === 710 && p.y === 1475) || (p.x === 910 && p.y === 1655)) {
        out.push(p);
        continue;
      }
      const near = (q) => {
        const d = Math.hypot(q.x-p.x, q.y-p.y), f = Math.min(0.32, 68 / d);
        return { x:p.x+(q.x-p.x)*f, y:p.y+(q.y-p.y)*f };
      };
      const l = near(a), r = near(b);
      for (let i = 0; i <= 6; i++) {
        const t = i/6, u = 1-t;
        out.push({x:u*u*l.x+2*u*t*p.x+t*t*r.x, y:u*u*l.y+2*u*t*p.y+t*t*r.y});
      }
    }
    return out;
  }
  function roadGeometry(paths, region) {
    const commands = [];
    const barrier = R.barriers[region],
      palettes = [
        { shoulder: '#564834', base: '#8e7758', inner: '#9c8664', seam: '#6f604c' },
        { shoulder: '#4b5043', base: '#756e57', inner: '#8e8367', seam: '#5a6354' },
        { shoulder: '#4e4d46', base: '#87857a', inner: '#a29f8e', seam: '#6e6d66' },
        { shoulder: '#51443e', base: '#7c6c61', inner: '#8c7c6d', seam: '#625750' },
        { shoulder: '#3f3d45', base: '#66636e', inner: '#827d89', seam: '#55525d' },
      ],
      road = palettes[region] || palettes[0];
    const onBridge = (p) =>
        p.x >= barrier.bounds[0] - 12 &&
        p.x <= barrier.bounds[1] + 12 &&
        barrier.gaps.some(([lo, hi]) => p.y >= lo && p.y <= hi),
      stone = region >= 2;
    const poly = (points, color) =>
      commands.push({ points, color, material: color === road.inner });
    const disk = (q, r, color) =>
      poly(
        Array.from({ length: 16 }, (_, j) => {
          const a = (j * Math.PI) / 8;
          return { x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r };
        }),
        color,
      );
    const segment = (a, b, w, color) => {
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (!d) return;
      const dx = (-(b.y - a.y) / d) * w,
        dy = ((b.x - a.x) / d) * w;
      poly(
        [
          { x: a.x + dx, y: a.y + dy },
          { x: b.x + dx, y: b.y + dy },
          { x: b.x - dx, y: b.y - dy },
          { x: a.x - dx, y: a.y - dy },
        ],
        color,
      );
    };
    const stroke = (a, b, color, width = 1) => commands.push({ a, b, color, width });
    const edges = [],
      seen = new Set(),
      nodes = new Map();
    for (const route of paths) {
      let path = route;
      if (region === 1) {
        const start = R.harbors.march.boardwalk[0],
          entry = path.findIndex((p) => p.x === start.x && p.y === start.y);
        if (entry > 0) {
          // Routes continue across timber for navigation; earth stops at its edge.
          // Set back the round 35-unit road cap so it cannot cover the first planks.
          const before = path[entry - 1],
            length = Math.hypot(start.x - before.x, start.y - before.y),
            setback = Math.min(41, length);
          path = [
            ...path.slice(0, entry),
            {
              x: start.x - ((start.x - before.x) * setback) / length,
              y: start.y - ((start.y - before.y) * setback) / length,
            },
          ];
        }
      }
      if (region === 2) path = path.filter((p) => !(p.x < 470 && p.y >= 1810 && p.y <= 2020));
      if(region===2 && path.length>2)path=marchRoadLine(path);
      if (region === 1) path = marchRoadLine(path.map(p=>p.x===700&&p.y===1490?{x:710,y:1475}:p.x===920&&p.y===1640?{x:910,y:1655}:p));
      for (const q of path) nodes.set(q.x + ':' + q.y, q);
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j],
          key = [a.x + ':' + a.y, b.x + ':' + b.y].sort().join('/');
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([a, b]);
        }
      }
    }
    for (const [w, color] of [
      [35, road.shoulder],
      [29, road.base],
      [23, road.inner],
    ]) {
      for (const [a, b] of edges) segment(a, b, w, color);
      for (const q of nodes.values()) disk(q, w, color);
    }
    // Clay wear is localized to maintained western cart routes. Forest
    // footpaths and the rest of the valley retain their existing earth palette.
    if (region === 0 && R.greenwoodLayout?.version)
      for (const [a, b] of edges) {
        const mx = (a.x + b.x) / 2,
          my = (a.y + b.y) / 2;
        if (
          mx > 350 &&
          mx < barrier.bounds[0] - 170 &&
          my < 1750 &&
          Math.hypot(a.x - b.x, a.y - b.y) > 160
        )
          segment(a, b, 12, '#9b624645');
      }
    const details = new Set();
    for (const [a, b] of edges) {
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (!length) continue;
      const ux = (b.x - a.x) / length,
        uy = (b.y - a.y) / length,
        nx = -uy,
        ny = ux,
        spacing = region === 4 ? 56 : region === 2 ? 64 : 48,
        anchor = a.x * ux + a.y * uy,
        first = Math.ceil(anchor / spacing) * spacing - anchor;
      if (region === 0 || region === 1 || region === 3)
        for (const side of [-1, 1])
          stroke(
            { x: a.x + nx * side * 12, y: a.y + ny * side * 12 },
            { x: b.x + nx * side * 12, y: b.y + ny * side * 12 },
            road.seam + (region === 3 ? '99' : '44'),
            region === 3 ? 1.8 : 1,
          );
      for (let t = first; t < length; t += spacing) {
        const p = { x: a.x + ux * t, y: a.y + uy * t },
          key = Math.round(p.x) + ':' + Math.round(p.y);
        if (details.has(key)) continue;
        details.add(key);
        const bridge = onBridge(p);
        if (bridge) {
          stroke(
            { x: p.x + nx * 26, y: p.y + ny * 26 },
            { x: p.x - nx * 26, y: p.y - ny * 26 },
            stone ? '#716e61' : '#705338',
            1,
          );
          continue;
        }
        if (region === 4) {
          stroke(
            { x: p.x + nx * 26, y: p.y + ny * 26 },
            { x: p.x - nx * 26, y: p.y - ny * 26 },
            road.seam,
            1,
          );
          const q = {
            x: a.x + ux * Math.min(length, t + spacing),
            y: a.y + uy * Math.min(length, t + spacing),
          };
          stroke(p, q, road.seam, 0.8);
        } else if (region === 2) {
          for (const side of [-1, 1])
            stroke(
              { x: p.x + nx * side * 23, y: p.y + ny * side * 23 },
              { x: p.x + nx * side * 5 + ux * 7, y: p.y + ny * side * 5 + uy * 7 },
              road.seam,
              0.9,
            );
        } else {
          const off = (Math.round(p.x + p.y) % 17) - 8,
            q = { x: p.x + nx * off, y: p.y + ny * off };
          stroke(
            q,
            { x: q.x + ux * (region === 1 ? 8 : 4), y: q.y + uy * (region === 1 ? 8 : 4) },
            region === 1 ? '#b7af8b66' : region === 3 ? '#403b3666' : '#c7b18a77',
            region === 1 ? 1.4 : 1.2,
          );
        }
      }
    }
    return commands;
  }
  function footpaths(ctx, paths, screen, region = -1) {
    if (region === 0 && R.greenwoodLayout?.version === 2) return;
    ctx.save();
    ctx.lineJoin = 'round';
    for (const path of paths || [])
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j],
          d = Math.hypot(b.x - a.x, b.y - a.y);
        if (!d) continue;
        const nx = (-(b.y - a.y) / d) * 9,
          ny = ((b.x - a.x) / d) * 9,
          points = [
            { x: a.x + nx, y: a.y + ny },
            { x: b.x + nx, y: b.y + ny },
            { x: b.x - nx, y: b.y - ny },
            { x: a.x - nx, y: a.y - ny },
          ].map(screen);
        ctx.fillStyle = '#8f805568';
        ctx.beginPath();
        points.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.fill();
      }
    ctx.restore();
  }
  function roads(
    ctx,
    paths,
    screen,
    region = 0,
    materials = null,
    viewport = null,
    greenwoodPaths = [],
    greenwoodKinds = [],
  ) {
    if (region >= 0 && region <= 4 && ctx.transform && ctx.quadraticCurveTo) return art_lanes(ctx,paths,screen,region,GreenwoodLandscape,greenwoodPaths,greenwoodKinds);
    if (region === 0 && R.greenwoodLayout?.version === 2)
      return GreenwoodLandscape.drawRoads(ctx, paths, screen, greenwoodPaths, greenwoodKinds);
    const barrier = R.barriers[region];
    let commands;
    if (roadCacheMatches(paths, region, barrier)) commands = roadCache.commands;
    else {
      commands = roadGeometry(paths, region);
      const inputs =
        paths.reduce((n, path) => n + 1 + path.length * 2, 1) +
        barrier.bounds.length +
        barrier.gaps.reduce((n, gap) => n + 1 + gap.length, 1);
      const coordinates = commands.reduce(
        (n, command) => n + (command.points ? command.points.length * 2 : 4),
        0,
      );
      roadCache =
        commands.length <= 4096 && inputs <= 8192 && coordinates <= 32768
          ? {
              region,
              paths: paths.map((path) => path.map((p) => [p.x, p.y])),
              bounds: [...barrier.bounds],
              gaps: barrier.gaps.map((gap) => [...gap]),
              commands,
            }
          : null;
    }
    const materialKey =
      'terrain:road:' + ['vale', 'march', 'highlands', 'frontier', 'crown'][region];
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const command of commands) {
      if (command.points) {
        const projected = command.points.map(screen);
        if (viewport && outsideScreen(projected, viewport, 160)) continue;
        ctx.fillStyle = command.color;
        ctx.beginPath();
        projected.forEach((p, j) => {
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
        if (command.material) materials?.paint(ctx, materialKey, screen, command.points);
        if (command.material && !materials && projected.length === 4) {
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = region === 4 ? '#bab7a122' : '#d4bd922b';
          ctx.lineWidth = 1.3;
          for (const t of [0.28, 0.7]) {
            const a = {
                x: projected[0].x * (1 - t) + projected[3].x * t,
                y: projected[0].y * (1 - t) + projected[3].y * t,
              },
              b = {
                x: projected[1].x * (1 - t) + projected[2].x * t,
                y: projected[1].y * (1 - t) + projected[2].y * t,
              };
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo((a.x + b.x) / 2 + 1.5, (a.y + b.y) / 2 - 1, b.x, b.y);
            ctx.stroke();
          }
          ctx.restore();
        }
      } else {
        const a = screen(command.a),
          b = screen(command.b);
        if (viewport && outsideScreen([a, b], viewport, 160)) continue;
        ctx.strokeStyle = command.color;
        ctx.lineWidth = command.width;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // One presentation contract for Canvas and the optional Pixi world.
  // Screen-space positions deliberately follow the original Canvas artist's
  // deterministic motion; there is no random emitter or save-game state.
  function atmosphereMotes({
    width,
    height,
    region = 0,
    darkness = 0,
    dungeon = false,
    room = false,
    optimized = false,
    time = 0,
  } = {}) {
    if (optimized || (region === 4 && !dungeon && !room)) return [];
    const dayMotes = ['#eadf9e', '#b8d8ca', '#dedcc7', dungeon || room ? '#b98569' : '#beb599', '#aa8ec0'],
      nightMotes = [dungeon || room ? '#c5cbda' : '#ddd8bb', '#ceeec3', '#ebede0', dungeon || room ? '#e6a170' : '#f2df9b', '#c7a4df'],
      count = dungeon || room ? 8 : region === 3 || region === 4 ? 18 : 14,
      fade = Math.max(0, Math.min(1, darkness)),
      day = dayMotes[region] || dayMotes[0],
      night = nightMotes[region] || nightMotes[0],
      rgb = [1, 3, 5].map((i) =>
        Math.round(
          parseInt(day.slice(i, i + 2), 16) * (1 - fade) +
            parseInt(night.slice(i, i + 2), 16) * fade,
        ),
      ),
      alpha = 0.18 + (dungeon || room ? .06 : [.12,.148,.13,.128,0][region]) * fade;
    return Array.from({ length: count }, (_, j) => {
      const seed = (j + 1) * 91 + region * 137;
      const t = time + j * 3.1, outside = !dungeon && !room;
      const dx = outside ? Math.sin(.74*t)*6 + Math.sin(.27*t)*10 : 0;
      const dy = outside ? Math.cos(.63*t)*4 + Math.cos(j*1.8 + time*.32)*8 : 0;
      return {
        haloRgb: [[255,211,107],[184,216,202],[222,220,199],[243,202,98]][region],
        halo: outside ? (.46 + .31*Math.sin(1.4*t)) * (.85 + .15*Math.cos(j)) * .52 : 0,
        x: dx + ((seed * 37 + time * (region === 3 && outside ? 4 : region >= 3 ? 10 : 5)) % (width + 80)) - 40,
        y:
          dy + ((seed * 53 + Math.sin(time * 0.7 + j) * 22 + time * (region === 3 && outside ? .9 : region === 3 ? 5 : 1.5)) %
            (height + 70)) -
          35,
        r: region >= 3 ? (j % 3 === 0 ? 1.8 : 1) : region === 1 ? (j % 4 === 0 ? 2.5 : 1.2) : 1.15,
        rgb,
        alpha,
      };
    });
  }

  function drawLightFixtures(ctx, renderedLights) {
    // Small flame inside the actual painted glass. No new pane, post or wall
    // appears at night, and the effect cannot overpaint the physical frame.
    for (const p of renderedLights) {
      if (p.kind !== 'lantern' || p.fixture !== 'glass' || p.lit === false) continue;
      const scale = Math.max(0.2, Math.min(2.5, Number(p.scale) || 1));
      const street = p.role === 'street',
        refuge = p.role === 'refuge';
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(scale, scale);
      // Restrained internal candle: curved silhouette, never a solid panel.
      // Preserve the approved translucent glass color, but encode opacity
      // via globalAlpha. Pixi's canonical vector accessory adapter accepts
      // hex fills plus alpha, not CSS rgba(...) paint strings.
      const baseAlpha = ctx.globalAlpha;
      ctx.globalAlpha = baseAlpha * (street ? 0.18 : 0.15);
      ctx.fillStyle = street ? '#edb562' : '#eeac57';
      ctx.beginPath();
      ctx.ellipse(0, 0, street ? 3.5 : 2.8, street ? 4.1 : 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = baseAlpha;
      ctx.fillStyle = refuge ? '#eac282' : '#e1a864';
      ctx.beginPath();
      ctx.moveTo(0, -3.3);
      ctx.bezierCurveTo(-2.2, -0.7, -1.6, 2.7, 0, 2.9);
      ctx.bezierCurveTo(1.9, 2.2, 2.4, -0.8, 0, -3.3);
      ctx.fill();
      ctx.fillStyle = '#fff0bc';
      ctx.beginPath();
      ctx.ellipse(0, 0.6, 0.75, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Shared logical coordinates for Canvas and the Pixi compositor. Each pool
  // belongs to a real source. Only street glass casts a separate ground ellipse.
  function greenwoodGlows(lights, hero, darkness, peaceBlend = 0) {
    const commands = [];
    const add = (x, y, radius, rgb, alpha, radiusY = radius) => {
      commands.push({ kind: 'screenGlow', x, y, radius, radiusY, rgb,
        alpha: Math.min(1, alpha * darkness), profile: 'greenwood' });
    };
    if (hero) add(hero.x, hero.y, 122, [235, 221, 184], .13 + .04 * peaceBlend);
    for (const p of lights.slice(0, 36)) {
      if (p.lit === false) continue;
      const glass = p.fixture === 'glass';
      const y = glass || p.kind === 'carried-lantern' ? p.y : p.y - (p.kind === 'window' ? 32 : 20);
      add(p.x, y, (p.radius || 76) * 1.18, [255, 177, 81], (p.alpha || .25) * 1.45);
      if (glass) {
        add(p.x, y, 16, [255, 171, 57], .38);
        add(p.x, y, 6, [255, 208, 111], .7, 7);
        if (p.role === 'street') add(p.x, y + 49, 57, [255, 175, 64], .30, 19);
      } else if (p.kind === 'carried-lantern') {
        add(p.x, y, 10, [255, 221, 150], .5);
      }
    }
    return commands;
  }

  function paintGreenwoodGlow(ctx, light) {
    softLight(ctx, light.x, light.y, light.radius, light.radiusY, light.rgb, light.alpha);
  }

  // Multiply first, then apply the sky gradient. Canvas and Pixi share these stops.
  const outdoorNights = [
    { moon: [166, 176, 220], top: [39, 52, 98], base: [19, 28, 62], opacity: 0.49 },
    { moon: [167, 186, 215], top: [27, 56, 89], base: [18, 34, 62], opacity: 0.49 },
    { moon: [169, 188, 224], top: [32, 57, 100], base: [16, 30, 60], opacity: 0.49 },
    { moon: [163, 193, 238], top: [26, 65, 129], base: [12, 46, 97], opacity: 0.42 },
    { moon: [177, 192, 212], top: [35, 56, 82], base: [20, 35, 53], opacity: 0.49 },
  ];
  function outdoorNight(region, peace) {
    const { moon, top, base, opacity } = outdoorNights[region];
    return {
      moon,
      top,
      opacity,
      bottom: region === 0 ? [19 - 9 * peace, 28 - 9 * peace, 62 - 11 * peace] : base,
      bottomAlpha: opacity - (region === 0 ? 0.34 : 0.28) * peace,
    };
  }
  // The sky darkens the ground, but molten rock remains a local light source.
  // Keep this separate from the 36 fixture slots and off the bridge decks.
  function lavaGlows(screen, bounds, darkness) {
    const result = [];
    if (!screen || !darkness) return result;
    for (const channel of [R.barriers[4], ...R.terrain[4].filter(p => p.kind === 'lava')]) {
      const { x1, x2, y1, y2, gaps } = channel;
      const [, , start, end] = channel.bounds || [x1, x2, y1, y2];
      for (let y = start + 18; y < end - 10; y += 36) {
        if (gaps.some(([lo, hi]) => y > lo - 28 && y < hi + 28)) continue;
        const [a, b] = channel.bounds ? R.channelBanks(4, y) : [x1, x2];
        const { x, y: sy } = screen({ x: a + (b - a) * moltenCore(y), y });
        if (x < -52 || x > bounds.width + 52 || sy < -23 || sy > bounds.height + 23) continue;
        result.push({
          kind: 'screenGlow', profile: 'greenwood', x, y: sy, radius: 52, radiusY: 23,
          rgb: [255, 121, 32], alpha: .37 * darkness,
        });
      }
    }
    return result;
  }

  function outdoorGlows(lights, hero, darkness, peaceBlend, region) {
    if (!region) return greenwoodGlows(lights, hero, darkness, peaceBlend);
    const [tint, spread, power] = [
      null,
      [[255, 193, 112], 1.26, 1.2],
      [[255, 183, 86], 1.03, 1.42],
      [[255, 179, 73], 1.24, 1.59],
      [[255, 193, 117], 1.13, 1.31],
    ][region];
    const commands = [];
    function add(x, y, radius, radiusY, rgb, a) {
      commands.push({
        kind: 'screenGlow',
        x,
        y,
        radius,
        radiusY,
        rgb,
        alpha: a * darkness,
        profile: 'greenwood',
      });
    }
    if (hero) add(hero.x, hero.y, 120, 119, [235, 221, 184], 0.115 + 0.04 * peaceBlend);
    for (const p of lights.slice(0, 36)) {
      if (p.lit === false) continue;
      const glass = p.fixture === 'glass',
        carried = p.kind === 'carried-lantern',
        fire = p.kind === 'fire' || p.kind === 'work-fire';
      const x = p.x,
        y = glass || carried ? p.y : p.y - (fire ? 13 : p.kind === 'window' ? 32 : 28);
      const heat = fire ? [255, 138, 49] : tint;
      const r = fire ? (p.kind === 'work-fire' ? 102 : 84) : (p.radius || 76) * spread;
      add(
        x,
        y,
        r,
        r * 0.93,
        heat,
        Math.min(0.39, (p.alpha || 0.25) * power) * (region === 3 ? 0.98 : 0.8),
      );
      if (glass || carried) {
        add(x, y, 18, 19, [255, 167, 63], 0.39);
        add(x, y, 6, 7, [255, 222, 142], 0.84);
        add(x, y, 2.3, 3.7, [255, 240, 187], 0.76);
        const h = !carried && { street: 48, refuge: 21, stall: 27, 'public-bath': 25 }[p.role];
        if (h) add(x, y + h, h === 48 ? 61 : 42, h === 48 ? 18 : 12, tint, h === 48 ? 0.33 : 0.19);
      } else if (fire) {
        add(x, y, 26, 22, [255, 151, 58], 0.34);
        add(x, y + 19, 64, 19, heat, 0.32);
      }
    }
    return commands;
  }

  function atmosphere(ctx, canvas, region = 0, opts = {}) {
    const night = !!opts.night,
      peace = !!opts.peace,
      dungeon = !!opts.dungeon,
      room = !!opts.room,
      hero = opts.hero || null,
      lights = opts.lights || [],
      daylight = !dungeon && !room ? opts.daylight : null,
      darkness = daylight ? Math.max(0, Math.min(1, daylight.darkness)) : night ? 1 : 0,
      peaceBlend = peace ? (daylight?.phase === 'victory-sunrise' ? daylight.progress : 1) : 0,
      time = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    ctx.save();
    // Regional color grade: gentle enough to preserve combat readability, strong enough to make each zone feel authored.
    const dayTints = [
      'rgba(213,229,163,.045)',
      'rgba(150,206,205,.05)',
      'rgba(221,219,184,.045)',
      dungeon || room ? 'rgba(215,157,120,.05)' : 'rgba(192,185,155,.05)',
      dungeon || room ? 'rgba(166,146,196,.05)' : 'rgba(219,197,166,.05)',
    ];
    const sky = dungeon || room ? null : outdoorNight(region, peaceBlend);
    const nightTints = [
      'rgba(39,47,67,.64)',
      'rgba(12,32,44,.48)', // Marches: wet blue reflections
      'rgba(19,29,42,.50)', // Ironroot: cool altitude, warm occupied windows
      dungeon || room ? 'rgba(32,20,35,.52)' : 'rgba(27,31,40,.52)', // Frontier: cool air over recovering ground
      dungeon || room ? 'rgba(27,19,43,.54)' : 'rgba(23,29,45,.52)', // Crown: shared night sky over violet stone
    ];
    const glow = (p, r = 120, a = 0.22, c = '255,218,151') => {
      if (!p) return;
      const q = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(0.35, `rgba(${c},${a * 0.48})`);
      q.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = q;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    };
    if (darkness > 0) {
      ctx.globalAlpha = darkness;
      if (sky) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = 'rgb(' + sky.moon + ')';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      }
      // Match the approved Canvas composite, including its rounding at twilight.
      if (sky) ctx.globalAlpha = darkness * sky.opacity;
      const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
      g.addColorStop(0, sky ? 'rgba(' + sky.top + ',1)' : nightTints[region]);
      g.addColorStop(
        1,
        sky
          ? 'rgba(' + sky.bottom + ',' + sky.bottomAlpha / sky.opacity + ')'
          : region === 0
          ? `rgba(${31 - 9 * peaceBlend},${40 - 9 * peaceBlend},${60 - 11 * peaceBlend},${0.64 - 0.34 * peaceBlend})`
          : `rgba(${9 + 13 * peaceBlend},${17 + 14 * peaceBlend},${30 + 19 * peaceBlend},${0.58 - 0.28 * peaceBlend})`,
      );
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Warm pools around the hero and inhabited field structures make night readable without flattening the whole scene.
      ctx.globalCompositeOperation = 'screen';
      const renderedLights = lights.slice(0, 36);
      if (sky) {
        if (region === 4)
          for (const light of lavaGlows(opts.screen, canvas, darkness)) paintGreenwoodGlow(ctx, light);
        for (const light of outdoorGlows(renderedLights, hero, darkness, peaceBlend, region))
          paintGreenwoodGlow(ctx, light);
      } else {
        glow(hero, 145, 0.18 + 0.04 * peaceBlend, region === 4 && (dungeon || room) ? '215,191,231' : '235,221,184');
        // Night sources are the current map's actual windows, services and fires.
        // Keep the soft lit ground distinct from the lamp itself. Only a small
        // radius for each source, with a larger effect at working kitchens/forges.
        for (const p of renderedLights) {
          const carried = p.kind === 'carried-lantern',
            window = p.kind === 'window',
            fire = p.kind === 'fire' || p.kind === 'work-fire',
            radius = carried
              ? 64
              : window
                ? 70
                : p.kind === 'work-fire'
                  ? 105
                  : fire
                    ? 90
                    : p.fixture === 'glass'
                      ? p.radius || 80
                      : 85,
            y = carried || p.fixture === 'glass' ? p.y : p.y - (window ? 32 : fire ? 13 : 28),
            source = { x: p.x, y },
            tint = region === 1 ? '245,208,150' : region === 4 ? '247,194,147' : '255,207,132';
          glow(
            source,
            radius,
            window ? 0.27 : fire ? 0.3 : p.fixture === 'glass' ? p.alpha || 0.25 : 0.25,
            tint,
          );
          if (carried) glow(source, 10, 0.5, '255,221,150');
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = darkness;
      // Luminous windows and sheltered lantern glass are localized light
      // sources, not new scenery obstacles. Fires already have drawn flames.
      drawLightFixtures(ctx, renderedLights);
    }
    if (darkness < 1) {
      ctx.globalAlpha = 1 - darkness;
      ctx.fillStyle = dayTints[region] || dayTints[0];
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const sun = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      sun.addColorStop(0, 'rgba(255,244,203,.07)');
      sun.addColorStop(0.45, 'rgba(255,255,255,0)');
      sun.addColorStop(1, region >= 3 ? 'rgba(97,56,55,.035)' : 'rgba(22,55,42,.025)');
      if (!opts.optimized) {
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    ctx.globalAlpha = 1;
    if (darkness < 1) {
      // A lit hand lantern keeps a small bloom in daylight; broad illumination
      // becomes visible after dark. Existing civic day/night lights stay off.
      ctx.globalCompositeOperation = 'screen';
      for (const p of lights.filter((p) => p.kind === 'carried-lantern').slice(0, 8))
        glow(p, 22, 0.12 * (1 - darkness), '255,221,150');
      ctx.globalCompositeOperation = 'source-over';
    }
    // A low directional sunset and diffuse rose/gold dawn read across the
    // existing isometric landscape. Endpoint-zero warmth avoids boundary flashes.
    if (daylight?.warmth > 0 && !dungeon && !room) {
      const dusk = daylight.phase === 'sunset';
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      softLight(ctx, canvas.width * (dusk ? 120 : 780) / 880,
        canvas.height * (dusk ? 180 : 50) / 520, canvas.width * 700/880, canvas.height * 700/880,
        dusk ? '255,149,63' : '255,170,167',
        daylight.warmth * .29 * (daylight.phase === 'victory-sunrise' ? 1.25 : 1));
      ctx.restore();
    } else if (daylight?.warmth > 0) {
      const sunset = daylight.phase === 'sunset',
        victory = daylight.phase === 'victory-sunrise';
      const wash = ctx.createLinearGradient(
        0,
        canvas.height * (sunset ? 0.15 : 0.8),
        canvas.width,
        canvas.height * (sunset ? 0.9 : 0.1),
      );
      const strength = daylight.warmth * (victory ? 1.25 : 1) * (region === 0 && sunset ? 0.76 : 1);
      wash.addColorStop(
        0,
        sunset ? `rgba(244,139,70,${0.23 * strength})` : `rgba(248,185,177,${0.18 * strength})`,
      );
      wash.addColorStop(0.52, `rgba(255,216,143,${0.07 * strength})`);
      wash.addColorStop(
        1,
        sunset ? `rgba(103,64,126,${0.09 * strength})` : `rgba(255,233,171,${0.19 * strength})`,
      );
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    // Keep the night safety grade and useful light pools, but omit purely
    // decorative pollen/mist/sparks and vignette in Optimization Mode.
    if (opts.optimized) {
      ctx.restore();
      return;
    }
    // Atmospheric motes are shared with Pixi, so both art paths retain
    // identical day/night palettes, movement, sizes, and region counts.
    const motes = atmosphereMotes({
      width: canvas.width,
      height: canvas.height,
      region,
      darkness,
      dungeon,
      room,
      optimized: !!opts.optimized,
      time,
    });
    if (motes.length) {
      for (const m of motes)
        if (m.halo) softLight(ctx, m.x, m.y, 6, 6, m.haloRgb.join(','), m.halo);
      ctx.globalAlpha = motes[0].alpha;
      ctx.fillStyle = `rgb(${motes[0].rgb.join(',')})`;
      for (const { x, y, r } of motes) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (sky) ctx.globalAlpha = 1 - darkness;
    // Soft vignette gives the miniature scene depth and focuses attention toward play space.
    const v = ctx.createRadialGradient(
      canvas.width * 0.5,
      canvas.height * 0.48,
      Math.min(canvas.width, canvas.height) * 0.18,
      canvas.width * 0.5,
      canvas.height * 0.5,
      Math.max(canvas.width, canvas.height) * 0.72,
    );
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(
      1,
      `rgba(${5 * (1 - darkness)},${15 * (1 - darkness)},${10 * (1 - darkness)},${0.12 + 0.03 * darkness})`,
    );
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  function enemyBodyKind(e) {
    if (!e?.species) return 'unknown';
    const rangedClass =
      e.ranged && ['mireling', 'ogre', 'orc', 'ashbeast', 'crownguard'].includes(e.species);
    return e.species + (rangedClass ? ':ranged' : '');
  }
  function drawDarkLordProfile(ctx, cloth = false) {
    // The ruler's right-facing head and identifiable nose, chin and shoulder.
    // The same portrait grammar is used on Stonecross's striking-die tray.
    ctx.fillStyle = cloth ? '#d8b477' : '#586d77';
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.lineTo(2, -5);
    ctx.lineTo(4, -2);
    ctx.lineTo(7, 0);
    ctx.lineTo(4, 1);
    ctx.lineTo(3, 4);
    ctx.lineTo(1, 5);
    ctx.lineTo(-3, 4);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-7, 5);
    ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fill();
    // The ruler's own tall pointed helm and broad three-tipped crown,
    // miniaturized from the actual Dark Lord silhouette, not generic royalty.
    ctx.fillStyle = cloth ? '#c19a65' : '#596274';
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.lineTo(-4, -6);
    ctx.lineTo(0, -8);
    ctx.lineTo(4, -5);
    ctx.lineTo(5, -3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cloth ? '#eed5a4' : '#4e646e';
    ctx.beginPath();
    ctx.moveTo(-5.5, -4);
    ctx.lineTo(-8, -8.6);
    ctx.lineTo(-3, -6.2);
    ctx.lineTo(0, -9.5);
    ctx.lineTo(3, -6.2);
    ctx.lineTo(7.8, -8.6);
    ctx.lineTo(5.8, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cloth ? '#604457' : '#e3e9e7';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(3, -4);
    ctx.stroke();
    ctx.fillStyle = cloth ? '#604457' : '#e3e9e7';
    ctx.fillRect(1, -2, 1.2, 1.2);
  }
  // Static Canvas architecture pass. Every path is world-anchored, using the
  // live projection and the union of the movement rectangles in plan.js.
  function citadelArchitecture(study) {
    const {walkable,partitions,rooms,size,scale}=study;
    const hash=DarkCrownLandscape.hash2;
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
        const [u,v]=p(x,y);DarkCrownLandscape.paintTile(c,{x:u,y:v},x+800,y+480);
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
        slab([l-6,r+6,t-6,b+6],'#827375','#302936',2);
      c.save();
      dungeonFloorPath(c,screen,'citadel',size);c.clip();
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
      // The axial runner is woven along the gate-to-command sightline.
      function carpet(start,end,w){
        const [x,y]=p(start,start), length=p(end,end)[1]-y;
        c.save();c.translate(x,y);
        function stripe(l,r,color){
          c.fillStyle=color;c.fillRect(l,0,r-l,length);
        }
        const half=w/2;
        stripe(-half-1,half+1,'#352338');
        stripe(-half,half,'#be9159');
        stripe(1-half,half-1,'#582539');
        stripe(6-half,half-6,'#933951');
        for(let side of [-1,1]){
          const u=side*(half-3.5);
          stripe(u-1,u+1,'#964b43');
          for(let v=3;v<length-2;v+=6)
            shape([[u,v-2],[u+1.6,v],[u,v+2],[u-1.6,v]],'#e3bd79');
        }
        const count=Math.max(1,Math.round(length/32)),step=length/count;
        for(let i=0;i<count;i++){
          const mid=(i+.5)*step, d=step/2-1;
          shape([[0,mid-d],[14,mid],[0,mid+d],[-14,mid]],'#66203b','#d8a763',1.2);
          c.save();c.translate(0,mid+1);c.scale(.9,.74);
          drawDarkLordProfile(c,true);c.restore();
        }
        for(const v of [0,length]){
          c.fillStyle='#dbb16c';c.fillRect(-half,v-1,w,2);
          for(let u=2-half;u<half;u+=3)c.fillRect(u,v?length:-3,1.3,3);
        }
        c.restore();
      }
      carpet(322,515,49);
      carpet(867,1150,49);
      carpet(1350,1810,49);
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
      function wall(x1,x2,y1,y2,h,barred,rim){
        // One dressed stone face with bevelled ends and a projecting coping.
        // Only the shallow trim overhangs the collision rectangle.
        function course(z,depth,out,cap,left,right){
          const l=x1-out,r=x2+out,t=y1-out,b=y2+out;
          const bevel=Math.min(5,(r-l)/3,(b-t)/3);
          prism([[l+bevel,t,z],[r-bevel,t,z],[r,t+bevel,z],[r,b-bevel,z],
            [r-bevel,b,z],[l+bevel,b,z],[l,b-bevel,z],[l,t+bevel,z]],
            depth,left,right,cap);
        }
        if(rim)course(0,14,0,'#51495b','#534b61','#42394c');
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
      // Butt joints. The x run owns an outside corner square. At inside
      // corners the y run stops one cap width early to avoid doubling it.
      const corners=new Map();
      for(const run of slices){
        const {axis,row,side,a,b}=run;
        for(const t of [a,b]){
          const key=axis?[row,t]:[t,row];
          if(!corners.has(key.join()))corners.set(key.join(),[0,0]);
          corners.get(key.join())[axis?0:1]=side;
        }
      }
      const front=[];

      for(const run of slices.sort((a,b)=>a.row+a.a-b.row-b.a)){
        const {row,axis,side}=run;
        if(row===275)continue;
        // The command partitions themselves now form the rim of the wells.
        if(partitions.some(w=>w.id.startsWith('headquarters-')&&
          (axis?w.axis==='y':w.axis==='x')&&
          row===(axis?(side<0?w.x2:w.x1):(side<0?w.y2:w.y1))&&
          run.a>=(axis?w.y1:w.x1)&&run.b<=(axis?w.y2:w.x2)))continue;
        const pos=(t,d=0,h=0)=>axis?[row+d*side,t,h]:[t,row+d*side,h];
        function join(t,dir){
          const turn=corners.get(pos(t).slice(0,2).join())[axis?1:0];
          // Give tall parapets the whole corner on both mirrored wings.
          const tall=row<=400&&side<0;
          const meetsTall=t<=400&&turn<0;
          const owns=tall!==meetsTall?tall:axis===0;
          return t+(owns===(turn===dir)?turn*19:0);
        }
        const a=join(run.a,-1),b=join(run.b,1);
        if(a>=b)continue;
        const back=side<0, h=back&&row<=400?(row===400?42:66):10;
        const len=b-a, parts=Math.max(1,Math.round(len/44));
        const exterior=!back&&!walkable.some(({bounds:q})=>
          q[axis]<run.b && q[axis+1]>run.a && q[3-axis]>row);
        function block(l,r,z,depth,cap,width=19){
          const top=[pos(l,0,z),pos(r,0,z),pos(r,width,z),pos(l,width,z)];
          // Both reflected runs need the same winding for visible faces.
          if((axis===0)===back)top.reverse();
          prism(top,depth,'#655c70','#4e485c',cap);
        }
        function masonry(){
          block(a,b,h,h+(exterior?16:3),'#918595');
          if(h<=10)return;
          for(let j=0;j<parts;j++){
            const lo=a+j*len/parts,hi=a+(j+1)*len/parts,m=(lo+hi)/2;
            edge([pos(lo),pos(lo,0,h)],'#383243',1);
            if(j%2===0 && study.windowClear(axis,row,m) && study.windowClear(axis,row,m+32)){
              poly([pos(m-10,0,8),pos(m-10,0,h-17),pos(m,0,h-10),pos(m+10,0,h-17),pos(m+10,0,8)],'#292633','#a3938b',1.4);
              edge([pos(m,0,13),pos(m,0,h-19)],'#dc935b',3);
            }else edge([pos(m,0,1),pos(m,0,h)],'#827587',5);
          }
          const count=Math.max(2,Math.round(len/38)),unit=len/(count-.34);
          for(let j=0;j<count;j++)block(a+j*unit,a+(j+.66)*unit,h+10,10,'#a4989e',18);
          if(row<250)for(const v of [a+9,b-9]){
            const [x,y]=pos(v,12);pier(x,y,h+12,23);
          }
        }
        if(exterior)front.push(masonry);
        else masonry();
      }
      for(const w of [...partitions].sort((a,b)=>a.x1+a.y1-b.x1-b.y1)){
        const along=w.axis==='x';let last=along?w.x1:w.y1;
        for(const [end,next] of [...w.gaps,[along?w.x2:w.y2]]){
          // Stop the cutaway drawing at the inner lip of a transverse
          // foundation. Keep the physical wall intact right up to the join.
          const mid=along?(w.y1+w.y2)/2:(w.x1+w.x2)/2;
          let lo=last,hi=end;
          for(const s of slices){
            if(s.axis!==(along?2:0)||mid<s.a||mid>s.b||s.row<=400||
               w.id.startsWith('headquarters-'))continue;
            if(s.side===1&&Math.abs(s.row-end)<12)hi=Math.min(hi,s.row-4);
            if(s.side===-1&&Math.abs(s.row-last)<12)lo=Math.max(lo,s.row+4);
          }
          if(hi>lo)wall(along?lo:w.x1,along?hi:w.x2,along?w.y1:lo,along?w.y2:hi,w.height,w.id==='gaol',w.id.startsWith('headquarters-'));
          last=next;
        }
      }
      // Distinct roof supports embedded in the solid wall segments.
      for(const [x,y] of [[1650,582],
        [992,1140],[1140,987],[1360,1518],[1518,1360],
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
      const S=1,W=3600*scale,H=1660*scale,ox=W/2,oy=225*scale;
      if(!surface){
        surface=typeof document==='undefined'?new ctx.canvas.constructor(W,H):document.createElement('canvas');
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
    if(!/^decor-/.test(e.id))return draw(c,e,p,...args);
    const guard=e.structure==='crown-ash-house';
    if(!guard&&e.structure!=='crown-logistics-bay')return draw(c,e,p,...args);
    const width=guard?52:47, eave=guard?-30:-27;
    c.save();
    c.beginPath();
    c.rect(p.x-90,p.y+eave,180,140);
    c.clip();
    draw(c,e,p,...args);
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
      c.translate(0,eave+1); c.scale(.65,.65); drawDarkLordProfile(c);
    }
    c.restore();
  }
  let citadelPainter;
  root.PrototypeVisuals = {
    caravanScenery,
    archiveArt,
    furnishProp,
    hasInteriorFloor,
    drawInteriorFloor,
    draw:drawYardRoof,
    drawDarkLordProfile,
    frontierTreeShoots,
    frontierGroundRecoveryAt,
    frontierGroundDetail,
    height,
    floor,
    dungeonFloorPath,
    dungeonLayout,
    dungeonEdges,
    dungeonArchitecture,
    roads,
    footpaths,
    terrain,
    terrainMotionLines,
    bridges,
    atmosphere,
    drawLightFixtures,
    lightingFixtures,
    atmosphereMotes,
    greenwoodGlows,
    outdoorGlows,
    lavaGlows,
    outdoorNight,
    allyBodyKind,
    enemyBodyKind,
    barracksVisualState,
    featureScale,
    assetSafeScale,
    contourRadius,
    ambientAnimalPose,
  };
  if (typeof module !== 'undefined') module.exports = root.PrototypeVisuals;
})(typeof window !== 'undefined' ? window : globalThis);
