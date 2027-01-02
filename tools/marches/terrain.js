let seed=993,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
let N=3600, mk=()=>{let c=document.createElement('canvas');c.width=c.height=N;return c.getContext('2d',{willReadFrequently:true})}
let m=mk(),t=mk()
let P=s=>new Path2D(s)
function line(c,path,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(path)}
let coast=P('M-50 -50 L130 -50 C300 320 40 460 110 690 Q207 1040 -65 1100 L-65 1490 Q65 1535 215 1630 Q410 2010 195 2350 T275 2890 Q420 2950 570 3140 T1160 3160 Q1310 3040 1590 3160 T2060 3280 Q2400 3250 2590 3350 T2790 3070 Q2830 2850 3100 2950 T3650 2610 L3650 3650 L-50 3650Z')
let waters=[
[coast,12],
[P('M730 -80 C690 380 1040 140 1350 185 S1930 30 2080 -70'),160],
[P('M2370 -80 C2190 240 2600 400 2420 740 S2040 1130 2140 1460 S1940 1840 2110 2040 Q2430 2400 2820 2230 T3220 1710 Q3210 1120 2910 1030 Q2530 1010 2410 770'),175],
[P('M2320 880 Q1880 940 1740 1370 T1330 1930 C950 2060 740 1710 530 1900 S340 2150 135 2070'),140],
[P('M2500 580 Q2680 860 3040 720 T3680 790'),132],
[P('M2770 2250 C2870 2490 2500 2540 2770 2790 S2980 3250 3030 3600'),158],
[P('M1980 1910 C1870 2120 1640 2040 1440 2270 S1200 2600 1320 2900 Q1430 3130 1170 3460'),110],
[P('M300 2100 C650 2130 670 2360 720 2480 S680 2820 400 2800'),95],
[P('M925 1920 C1240 1770 1400 2100 1590 1880'),320],
[P('M2410 650 Q2190 710 2020 660'),129],
[P('M1705 1290 Q1610 1100 1350 1100 T765 900'),72],
[P('M2430 2270 Q2100 2500 1780 2340'),70],
[P('M120 950 Q220 800 320 770'),94],
[P('M3080 2960 Q3220 2640 3520 2450'),92]]
for(let [delta,col] of [[340,28],[220,48],[130,74],[72,98],[32,122],[0,160],[-45,201],[-104,229],[-180,245]]){
 m.fillStyle='rgb('+[col,col,col]+')';m.fill(coast)
 for(let [p,w] of waters)if(w+delta>0)line(m,p,m.fillStyle,w+delta)
}
let a=m.getImageData(0,0,N,N).data, pixels=t.createImageData(N,N),b=pixels.data,field=new Uint8Array(N*N),rnd=Float32Array.from({length:512*512},()=>rand()-.5)
function noise(x,y){let u=x|0,v=y|0,i=(u+512*v)&262143,j=(i+512)&262143;u=x-u;v=y-v;return ((1-u)*rnd[i]+u*rnd[i+1])*(1-v)+((1-u)*rnd[j]+u*rnd[j+1])*v}
let pal=[[86,94,65],[97,102,67],[119,115,73],[130,121,84],[105,93,68],[79,83,61],[79,99,79],[65,106,96],[55,100,100],[47,91,99],[41,82,92],[36,74,87]]
const ridges=[355,980,650,1050,2660,1610,570,590,2240,2950,510,470,1380,420,540,455,470,2520,460,520]
for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){
 let v=noise(x/83,y/130),u=noise(x/41,y/57),fine=noise(x/9,y/16),f=noise(x/210,y/260)
 let X=Math.min(3599,Math.max(0,x+v*83+u*29+fine*11))|0,Y=Math.min(3599,Math.max(0,y+u*61+f*42+fine*14))|0
 let h=a[(X+N*Y)*4]+(v+u*.55+f*.72+fine*.27)*50+11
 h=Math.max(0, Math.min(255,h));field[k]=h
 // Feather the dry hummocks into surrounding wet grass. Never use rectangular plot masks.
 let elevation=0
 for(let j=0;j<ridges.length;j+=4){
  let dx=(x-ridges[j])/ridges[j+2],dy=(y-ridges[j+1])/ridges[j+3]
  elevation=Math.max(elevation,1-dx*dx-dy*dy)
 }
 let dry=Math.min(1,Math.max(0,(elevation+v*.16+u*.09)*1.7))
 let sheet=68+noise(x/105,y/215)*166+noise(x/35,y/90)*84+fine*38+f*56
 if(h<150){let W=Math.min(1,(150-h)/35);h+=Math.max(0,Math.min(182,sheet)-h)*W*(1-dry)}
 let j=h/24|0,l=h/24-j,d=(fine*13+v*11+rand()*9-4+f*20)*(h>155?.42:1)
 for(let i=0;i<3;i++)b[4*k+i]=pal[j][i]*(1-l)+pal[j+1][i]*l+d
 b[k*4+3]=255
}
t.putImageData(pixels,0,0)
let wet=(x,y)=>field[(x|0)+N*(y|0)]
for(let i=0;i<66000;i++){
 let x=rand()*3600,y=rand()*3600,h=wet(x,y)
 if(h>150){if(rand()>.19)continue;t.fillStyle=rand()<.6?'#acd2b331':'#19445035';t.beginPath();t.ellipse(x,y,rand()*16+3,rand()*1.9,-.78,0,6.29);t.fill()}
 else {let n=h>45&&h<100?7:2; t.fillStyle=rand()<.5?'#d1bb693f':'#323d2942';for(let j=0;j<n;j++)t.fillRect(x+rand()*24,y+rand()*19,1+rand()*2,rand()*10+1)}
}
let roads=[
['M0 1240 Q105 1220 305 1295 Q530 1350 725 1190 L990 690 Q1100 470 1470 475 Q1850 530 1930 390 ',68],
['M725 1190 Q800 1520 985 1640 L985 2230 Q980 2350 905 2420 Q700 2590 500 2620',76],
['M905 2420 Q980 2660 1120 2720 L1510 2720 Q1740 2730 1930 2969 L2200 2969',65],
['M1930 390 L2510 390 Q2720 310 2940 321 L3180 305',45],
['M990 690 Q1360 780 1520 905 L1860 1075 Q1900 1380 1970 1663 L2390 1663',46],
['M985 1640 Q1100 1610 1140 1465',34],
['M1835 2862 Q1980 2540 2430 2650 L3020 2650 Q3400 2480 3375 2050 C3310 1640 3470 1350 3420 1040 L3390 525 Q3380 305 3180 305',42],
['M1970 1663 L1990 1700',32],
['M475 1307 Q400 1060 490 860',40]]
let roadMap=mk(),spans=[]
// Soften the union once, then shade by coverage. This rounds the inside
// corners of forks and keeps every verge outside the connected carriageway.
let bed=mk(),soft=mk()
for(const [s,w] of roads){
 const p=P(s)
 line(roadMap,p,'white',w+78)
 line(bed,p,'white',w+6)
}
soft.filter='blur(10px)'
soft.drawImage(bed.canvas,0,0)
const soil=soft.getImageData(0,0,N,N)
const stops=[[0,49,49,32,0],[22,55,53,36,85],[54,83,80,53,210],
 [84,70,68,46,255],[99,76,73,50,255],[119,158,148,111,255],
 [147,149,139,103,255],[225,151,141,106,255],[255,155,145,111,255]]
const shades=Array.from({length:256},(_,a)=>{
 const j=stops.findIndex(stop=>stop[0]>=a)
 if(!j)return stops[0].slice(1)
 const lo=stops[j-1],hi=stops[j]
 return hi.map((v,i)=>lo[i]+(v-lo[i])*(a-lo[0])/(hi[0]-lo[0])).slice(1)
})
for(let i=0;i<soil.data.length;i+=4){
 const a=soil.data[i+3]
 if(a)soil.data.set(shades[a],i)
}
bed.putImageData(soil,0,0)
t.drawImage(bed.canvas,0,0)
// Stroke a ribbon around the route, then remove its center. This keeps
// the two wheel bands 24 world units apart through every heading and bend.
// Isolate each route so that a cut cannot erase marks on another road.
soft.filter='none'
soft.lineCap='butt'
soft.lineJoin='round'
for(const [s,w] of roads)if(w>40){
 const p=P(s)
 soft.clearRect(0,0,N,N)
 soft.globalCompositeOperation='source-over'
 soft.strokeStyle='#514b36'
 soft.lineWidth=28
 soft.stroke(p)
 soft.globalCompositeOperation='destination-out'
 soft.lineWidth=20
 soft.stroke(p)
 // Traffic fans out at junctions. Fade branch ends into the common bed,
 // keeping the incoming Greenwood tracks continuous to the map boundary.
 const guide=document.createElementNS('http://www.w3.org/2000/svg','path')
 guide.setAttribute('d',s)
 for(const at of [0,guide.getTotalLength()]){
   const {x,y}=guide.getPointAtLength(at)
   if(x===0)continue
   const fade=soft.createRadialGradient(x,y,18,x,y,74)
   fade.addColorStop(0,'black');fade.addColorStop(1,'transparent')
   soft.fillStyle=fade
   soft.fillRect(x-74,y-74,148,148)
 }
 t.save();t.globalAlpha=.145;t.drawImage(soft.canvas,0,0);t.restore()
}
for(let i=0;i<83000;i++){let x=rand()*3600,y=rand()*3600;if(wet(x,y)>125)continue;t.fillStyle=i%2?'#dfd5a016':'#20251015';t.fillRect(x,y,rand()*10+1,rand()*8)}
let mask=roadMap.getImageData(0,0,N,N).data
function pier(x,y,X,Y,w){
 spans.push([x,y,X,Y,w]);line(roadMap,P("M"+x+" "+y+"L"+X+" "+Y),"white",w+34);t.save();t.translate(x,y);t.rotate(Math.atan2(Y-y,X-x));let L=Math.hypot(X-x,Y-y)
 t.fillStyle='#423929';t.fillRect(0,-w/2-3,L,w+6)
 for(let i=0;i<L;i+=11){t.fillStyle=['#a18962','#9b845e','#ad956e'][rand()*3|0];t.fillRect(i,-w/2,10,w)}
 for(let sign of [-1,1]){t.fillStyle='#615039';t.fillRect(0,sign*(w/2-4),L,4);for(let i=0;i<L;i+=58){t.fillStyle='#453c2d';t.fillRect(i,sign*w/2-6,12,12);t.fillStyle='#c6af80';t.fillRect(i+1,sign*w/2-8,9,9)}}t.restore()
}
for(let args of [[845,2472,625,2595,76],[811,1029,917,828,68],[985,1620,985,2240,86],[1130,2720,1490,2720,75],[1510,900,1860,1075,80],[1860,1075,1897,1300,80],[1970,1663,2360,1663,84],[2080,390,2530,390,86],[2440,2650,3000,2650,84],[3393,570,3420,1040,84],[1960,2969,1960,3200,84],[1960,3190,1960,3370,95],[2910,565,2910,790,86],[370,895,190,790,48],[1620,450,1620,145,48],[2020,393,2040,674,38],[500,2620,520,2790,47]])pier(...args)
mask=roadMap.getImageData(0,0,N,N).data;function marsh(ctx){
 seed=617
 let proj=(x,y)=>[2940+.76*(x-y),246+.27*(x+y)]
 function seg(x,y,X,Y,col,w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
 ctx.save()
 // Keep dense banks, but separate tuft centers in projected pixels.
 const tufts=[]
 for(let j=0;j<23400;j++){
 let x=rand()*3600,y=rand()*3600,h=wet(x,y)
 if(h<24||h>169||mask[((x|0)+(y|0)*3600)*4]||noise(x/72,y/122)+.38*noise(x/36,y/47)<-.1||x>2350&&x<3000&&y>1290&&y<1950||x>2030&&x<2620&&y>2740&&y<3170)continue
 let [u,v]=proj(x,y),ht=(h>95?9:6)+rand()*13
 // Consume the same random sequence even when skipping a clump.
 if(tufts.some(([a,b])=>((a-u)/17)**2+((b-v)/9)**2<1)){
   for(let n=0;n<27;n++)rand()
   continue
 }
 tufts.push([u,v])
 const facing=j%2?1:-1
 seg(u-10,v,u+13,v,'#182e2b55',3)
 for(let l=-4;l<5;l++){
 let X=u+facing*(l*2+rand()*2)
 seg(X,v,X+facing*(l*1.4-1),v-ht*(.4+rand()*.6),['#515936','#b7ad5b','#777e40','#898b45','#b9a758'][rand()*5|0],1.8)
 }
 }
 for(let [x,y,X,Y,w] of spans){
 let L=Math.hypot(X-x,Y-y),dx=(X-x)/L,dy=(Y-y)/L
 let [x1,y1]=proj(x,y),[x2,y2]=proj(X,Y)
 for(let s of [-1,1]){
 let a=.76*(-dy-dx)*w*s/2,b=.27*(dx-dy)*w*s/2
 const landing=x===2910;let hi=landing?7:w>50?17:11
 for(let k=0;k<=Math.ceil(L/70);k++){
 let u=k/Math.ceil(L/70),r=x1+a+(x2-x1)*u,q=y1+b+(y2-y1)*u
 seg(r,q+5,r,q-hi,'#3b3327',8);seg(r-1,q+2,r-1,q-hi,'#91744c',4);seg(r-3,q-hi,r+3,q-hi,'#d2b77e',3)
 }
 if(w>50&&!landing){seg(x1+a,y1+b-hi+4,x2+a,y2+b-hi+4,'#443b29',5);seg(x1+a,y1+b-hi+3,x2+a,y2+b-hi+3,'#b39468',2)}
 }
 }
 ctx.restore()
}
// Offline only. Both the playable depths and the art come from this surface.
function exportGround(){
 const c=document.createElement('canvas')
 c.width=5504;c.height=2016
 const ctx=c.getContext('2d')
 ctx.setTransform(.76,.27,-.76,.27,2752,48)
 ctx.drawImage(t.canvas,0,0)
 ctx.setTransform(1,0,0,1,-188,-198);marsh(ctx)
 const paths=roads.map(([s])=>{
   const path=document.createElementNS('http://www.w3.org/2000/svg','path')
   path.setAttribute('d',s)
   const n=Math.ceil(path.getTotalLength()/60)
   return Array.from({length:n+1},(_,j)=>{
     const p=path.getPointAtLength(path.getTotalLength()*j/n)
     return [Math.max(65,Math.round(p.x)),Math.round(p.y)]
   })
 })
 const rows=[]
 for(let y=3;y<N;y+=6){
   const row=[];let deep=false
   for(let x=3;x<N;x+=6){
     const water=wet(x,y)>=155
     if(water!==deep){row.push(x-3);deep=water}
   }
   if(deep)row.push(N)
   rows.push(row)
 }
 return {paths,rows,spans,image:c.toDataURL('image/webp',.94).split(',')[1]}
}
