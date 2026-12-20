# Mirejaw’s Treasury review · Flooded Marches

## Decision and scope

The approved visual work in #968 stops at the Sunken Archive, commit 3dcb06802a33c453744d4ff69bdeb618e696eeea. This separate preview of supply-march awaits Joel’s review. It does not change any live game files or set a release requirement for v0.9.2. Never merge or publish on the strength of preview approval.

Keep regional reviews bounded. Start from unreadable or misplaced art. Room expansion, encounter changes and major redraws need their own review. Greenwood still has a separate review pending for Scornfang himself, Thornfang, Mira and the pups, and the Lifebinder, Borin and the estate attendants. The Dark Lord assigned those attendants. Their Crown soldier model is intentional. Keep class and monster balancing separate.

## What to review

The 900 × 900 room expands to 1,260 × 1,260. Mirejaw’s wetland hydrology informs the channel, sluice, gauges, skiff and water samples. Direjaw’s geotechnical work informs the surveying bench, field samples and captain’s equipment. Check the moorings, banks, deck joints, bridge ends and sightlines at gameplay zoom. Review the captain, melee and ranged guards and caches separately as well as in context.

Eight defenders and three supply caches remain. Their positions change. Two crossing lanes and alternating pressure jets change play. Both jets give two seconds of warning and stop when the garrison falls. Treat the layout, hazards, save migration and lighting changes as proposals. Reconcile with current encounter and save rules before porting any approved changes.

## Evidence and next action

Joel’s Library holds Mirejaw-comparison.png, Mirejaw-expanded.png, Mirejaw-waterworks.png, Mirejaw-garrison.png and Mirejaw-preview-source.zip. The ZIP checksum (SHA-256) is a8ca50aad167a8d6aa6f1809810b711768fbf9031eb8606639c0ef15f628adb2. Its rebuild.sh reproduces the views. The embedded snapshot below also allows recovery without the ZIP.

The native Canvas captures check that rendering leaves serialized game state unchanged. In Normal and Nightmare, the probe tested two crossings and three blocked points, then routed from the entrance area to the eight enemies, three caches and exit. These are diagnostic samples. Browser, Pixi, physical device, real combat, save migration and full progression acceptance remain open. Before integration check existing saves mid-room, guard and cache continuity, post-clear hazards, historical room fixtures, navigation, and both languages.

Recovery from this document reproduced all six modified modules exactly and passed the route checks. Compared with the Library captures, the garrison matched exactly. The comparison, expanded and waterworks renders differed by 298, 143 and 422 pixels respectively. Use the Library originals for visual review.

Next step is owner review of the four images. Hold integration until a decision. Recheck main and #968 before porting. Do not apply this frozen patch directly to a release branch.

## Reproduce in a disposable directory

From a repository with the #968 checkpoint available, run the following in Bash. The isolated directory uses Node, Git, DejaVu Sans and the pinned Canvas dependency. The patch is inert Markdown and applies only to the extracted copy.

```bash
review="$PWD/docs/MIREJAW_TREASURY_PREVIEW.md"
tmp=$(mktemp -d)
mkdir "$tmp/a968"
git archive 3dcb06802a33c453744d4ff69bdeb618e696eeea src/prototype | tar -x -C "$tmp/a968"
cd "$tmp" || exit 1
cp -R a968/src/prototype tidal
extract() { awk -v tag="## $1" '$0==tag {getline; active=1; next} active && /^\x60\x60\x60/ {exit} active {print}' "$review"; }
extract snapshot > preview.patch
git apply --directory=tidal -p3 preview.patch || exit 1
for script in render check boards; do extract "$script" > "$script.cjs"; done
npm install --no-save @napi-rs/canvas@0.1.100
node render.cjs old && node check.cjs && node render.cjs && node boards.cjs
```

## snapshot
```diff
--- a/src/prototype/engine.js
+++ b/src/prototype/engine.js
@@ -1696,7 +1696,7 @@
     treasuryInterior(z) {
       const room = this.supplyRoom(z.id),
         layout = room && R.treasuryDecor?.[room.id],
-        targetVersion = room?.id === 'supply-crown' ? 5 : room?.id === 'supply-highlands' ? 6 : 3;
+        targetVersion = room?.id === 'supply-march' ? 4 : room?.id === 'supply-crown' ? 5 : room?.id === 'supply-highlands' ? 6 : 3;
       if (!room || !layout) return;
       if (z.treasuryEntryVersion !== 1) {
         const exit = z.npcs.find((n) => n.kind === 'exit');
@@ -1774,7 +1774,7 @@
           Object.assign(recovery, this.safe(...point, z.id));
         }
       }
-      if (room.id !== 'supply-highlands') {
+      if (room.id !== 'supply-highlands' && room.id !== 'supply-march') {
         for (let j = 0; j < 3; j++) delete this.s.discovered[room.region + ':bundle-' + j];
         for (let j = 0; j < collected; j++) this.s.discovered[room.region + ':bundle-' + j] = true;
       }
@@ -9071,17 +9071,19 @@
       }
     }
     traps() {
-      if (this.peace || this.supplyRoom()) return [];
+      const tide = this.zoneId === 'supply-march';
+      if (this.peace || (!tide && this.supplyRoom())) return [];
+      if(tide && !this.zone().enemies.some(e=>e.roomGuard && e.hp>0)) return [];
       const z = this.zone(),
         side = this.sideDungeon(),
         dungeon = dungeonIds.includes(this.s.zone),
-        tune = side
+        tune = tide ? {cycle:10,warning:2,active:0.5,offset:5,damage:0.05,jetLength:96,jetHalfWidth:23} : side
           ? R.sideDungeonTrapTuning[side.region]
           : dungeon
             ? R.dungeonTrapTuning[this.s.zone]
             : R.outdoorMiniTrapTuning[this.s.zone],
         activeMinis = side || dungeon ? [] : (z.minis || []).filter((m) => !m.cleared),
-        posts = side
+        posts = tide ? [{x:446,y:711,kind:'jet',index:300},{x:801,y:711,kind:'jet',index:301}] : side
           ? (side.traps || []).map(([x, y, kind], index) => ({ x, y, kind, index: 200 + index }))
           : dungeon
             ? R.dungeonTraps[this.s.zone].map(([x, y, kind], index) => ({ x, y, kind, index }))
--- a/src/prototype/rules.js
+++ b/src/prototype/rules.js
@@ -1575,7 +1575,7 @@
       objective: "Recover 2 caches from Scornfang's Treasury",
     },
     {
-      id: 'supply-march',
+      id: 'supply-march',size:1260,
       region: 'march',
       boss: 'mire',
       count: 3,
@@ -1619,18 +1619,7 @@
       },
     ],
     'supply-march': [
-      {
-        id: 'flood-divider',
-        axis: 'x',
-        x1: 185,
-        x2: 835,
-        y1: 435,
-        y2: 495,
-        gaps: [
-          [285, 430],
-          [635, 790],
-        ],
-      },
+      {id:'flood-divider',axis:'x',x1:40,x2:1220,y1:470,y2:610,gaps:[[266,442],[808,984]]},
     ],
     'supply-highlands': [
       {
@@ -1791,7 +1780,7 @@
       ],
     },
   };
-  const treasuryCacheSpots = {
+  const treasuryCacheSpots = {'supply-march': [[1020,288],[1115,1080],[525,1115]],
     'supply-highlands': [
       [745, 190],
       [780, 800],
@@ -1866,55 +1855,47 @@
     ],
     'supply-march': [
       {
-        x: 320,
-        y: 340,
+        x: 347, y: 309,
         role: 'melee',
         group: 'entry',
       },
       {
-        x: 530,
-        y: 360,
+        x: 679, y: 300,
         role: 'melee',
         group: 'stores',
       },
       {
-        x: 590,
-        y: 655,
+        x: 151, y: 739,
         role: 'melee',
         group: 'reserve',
       },
       {
-        x: 745,
-        y: 590,
+        x: 935, y: 877,
         group: 'command',
         name: 'Mirejaw captain',
         captain: true,
       },
       {
-        x: 300,
-        y: 645,
+        x: 461, y: 932,
         role: 'ranged',
         group: 'entry',
         name: 'Marsh watch guardian',
       },
       {
-        x: 690,
-        y: 270,
+        x: 1092, y: 409,
         role: 'melee',
         group: 'stores',
         name: 'Marsh treasury guardian',
       },
       // Protect Direjaw on the captain's side of the flood divider.
       {
-        x: 700,
-        y: 735,
+        x: 711, y: 989,
         role: 'ranged',
         group: 'command',
         name: 'Marsh command lookout',
       },
       {
-        x: 840,
-        y: 650,
+        x: 1117, y: 693,
         role: 'ranged',
         group: 'command',
         name: 'Marsh rear lookout',
@@ -2072,17 +2053,12 @@
       [480, 305, 'supply-stack', 0, 'scornfang-relocation-inventory'],
     ],
     'supply-march': [
-      [165, 690, 'mire-pool', 0],
-      [275, 205, 'fish-rack', 18],
-      [690, 205, 'reed-nest', 26],
-      [665, 500, 'shell-hoard', 22],
-      [175, 445, 'drift-seat', 18],
-      [785, 760, 'boss-chest', 20],
-      [360, 700, 'mud-nest', 0],
-      [470, 205, 'fishing-net', 0],
-      [560, 690, 'wallow', 0],
-      [745, 405, 'bone-pile', 0],
-      [330, 460, 'sleep-roll', 0],
+[375,104,'fish-rack',18],[553,105,'fishing-net',12],[793,105,'locker',18],[894,111,'locker',15],[1134,137,'survey',23],
+[133,302,'tide-chart',18],[628,441,'sluice',0],[96,865,'reed-nest',0],[169,1033,'cot',0],
+[302,1130,'cot',0],[100,1158,'shell-hoard',0],[695,1151,'locker',16],[1132,917,'bench',21],
+[1191,655,'standard',0],[855,1111,'samples',0],[219,143,'light',0],[1161,275,'light',0],
+[426,1165,'light',0],[95,798,'light',0],[676,134,'tubs',0],[164,439,'skiff',0],
+[207,1150,'locker',0],[460,123,'tubs',0],[1080,111,'samples',0],
     ],
     'supply-highlands': [
       [160, 350, 'ridge-hearth', 18, 'household-hearth'],
--- a/src/prototype/visuals.js
+++ b/src/prototype/visuals.js
@@ -364,6 +364,213 @@
   };
   // Sunken Archive art is scoped to presentation copies. Keep both renderers
   // on the same drawing and placement code, including the three extra props.
+function depot(c,p,e){
+ c.save();c.translate(p.x,p.y);c.lineJoin=c.lineCap='round'
+ const ink='#1e2929',oak='#966440',tan='#c78e56',gold='#ebc477',brass='#b08a4c',dark='#533b31',iron='#44575a',mint='#90c4af',sea='#236362',red='#a84430',ivory='#fae6ae'
+ function form(f,s=ink,w=1.6){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
+ function path(a){c.beginPath();for(let i=0;i<a.length;i+=2)c[i?'lineTo':'moveTo'](a[i],a[i+1])}
+ function poly(a,...z){path(a);c.closePath();form(...z)}
+ function line(a,s=ink,w=1.6){path(a);form(null,s,w)}
+ function b(x,y,w,h,f,s=ink,t=1.5,r=1){c.beginPath();c.roundRect(x,y,w,h,r);form(f,s,t)}
+ function o(x,y,w,h,f,s=ink,t=1.5){c.beginPath();c.ellipse(x,y,w,h,0,0,7);form(f,s,t)}
+ function at(x,y,fn){c.save();c.translate(x,y);fn();c.restore()}
+ function shadow(w=31){o(2,2,w,6,'#0b1e2366',null)}
+ function rod(a,f=tan,w=4){line(a,ink,w+2);line(a,f,w)}
+ const pos=(x,y)=>[(x-y)*.76,(x+y)*.27]
+ function spot(x,y,fn){at(...pos(x,y),fn)}
+ if(!e)ground();else if(e.renderKind==='enemy')croc();else if(e.kind==='bundle')cargo();else prop(e.structure)
+ c.restore()
+ function ground(){
+ let state=132;const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
+ const rim=(x,y,X,Y,h,col)=>{let [a,d]=pos(x,y),[u,v]=pos(X,Y);poly([a,d,u,v,u,v+h,a,d+h],col);line([a,d+1,u,v+1],tan,2)}
+ c.save();c.transform(.76,.27,-.76,.27,0,0)
+ b(0,0,1260,1260,'#214c4b',ink,5)
+ b(12,12,1236,1236,null,'#386668',15)
+ for(let j=0;j<80;j++){let a=rnd()*1180,l=7+rnd()*36;for(let z of [16,1239]){line([a,z,a+l,z],'#91c2a546',2);line([z,a,z,a+l],'#91c2a546',2)}}
+ c.restore()
+ rim(40,1220,1220,1220,15,dark);rim(1220,40,1220,470,15,'#493931');rim(1220,610,1220,1220,15,'#493931')
+ c.save();c.transform(.76,.27,-.76,.27,0,0)
+ function deck(x,y,w,h,base,colors,len=32){
+ b(x,y,w,h,base,ink,4)
+ for(let k=0;k<h-6;k+=len){
+ let r=Math.min(h-6-k,len),a=x+3
+ while(a<x+w-3){let f=Math.min(155+Math.floor(rnd()*210),x+w-3-a)
+ if(x+w-3-a-f<37)f=x+w-3-a
+ b(a,y+3+k,f,r,colors[(rnd()*colors.length)|0],'#2f282866',1.8)
+ line([a+3,y+5+k,a+f-3,y+5+k],'#f4d29940',2)
+ if(f>52){let m=y+3+k+r*.61;line([a+12,m,a+f*.52,m+2,a+f*.78,m],'#402a233a',1.5)
+ for(let q of [a+6,a+f-6])o(q,m,2,2,'#372e2aa3',null)}
+ a+=f
+ }}
+ }
+ const plank=['#976c4b','#986a49','#926446','#a07450','#9a7256'],grey=['#666557','#747060','#706856','#6b6657']
+ deck(40,40,1180,430,oak,plank)
+ deck(40,610,1180,610,iron,grey)
+ function mat(x,y,w,h,f,g){b(x,y,w,h,f,'#2e302a',4);b(x+6,y+6,w-12,h-12,null,g,3);b(x+16,y+16,w-32,h-32,null,g,1.5);for(let d of [x+13,x+w-13])for(let k of [y+13,y+h-13])b(d-5,k-5,10,10,g,null)}
+ mat(55,67,202,346,'#3c5550','#b9a069')
+ mat(760,777,448,410,'#764237','#d2a766')
+ for(let j=0;j<2;j++){let d=76-17*j;b(913-d,974-d,2*d,2*d,null,'#c58454',3)};for(let j=-1;j<=1;j++)line([869,980+j*17,890,968+j*17,911,980+j*17,932,968+j*17,953,980+j*17],'#d99c61',4)
+ for(let x of [798,1171])for(let y=812;y<1167;y+=33)if(x<1000||y<1000)poly([x-7,y,x,y-8,x+7,y,x,y+8],'#c88a54',null)
+ for(let y of [810,1155])for(let x=836;x<1158;x+=34)line([x-8,y+4,x,y-4,x+8,y+4],'#ce9b60',3)
+ mat(62,837,356,365,'#907042','#e1bd78')
+ for(let y=857;y<1184;y+=8)line([80,y,400,y],'#c594563d',3)
+ for(let x of [74,394])for(let j=845;j<1200;j+=10)line([x-16,j,x+16,j],gold,1.8)
+ for(let [x,y] of [[1020,288],[525,1115]])mat(x-75,y-66,150,132,'#205558','#dcc177')
+ mat(1039,1011,142,132,'#205558','#dcc177')
+ for(let k of [48,462,619,1212]){line([40,k,1220,k],ink,13);line([40,k,1220,k],dark,10);line([40,k-2,1220,k-2],tan,4)}
+ const water=c.createLinearGradient(0,470,0,610);water.addColorStop(0,'#123f44');water.addColorStop(.3,'#256469');water.addColorStop(.86,'#327d79');water.addColorStop(1,'#73a397');b(1,470,1258,140,water,null)
+ for(let j=0;j<85;j++){let x=46+rnd()*1110,y=478+rnd()*118;line([x,y,x+8,y-2,x+21+rnd()*35,y],'#ace6cd4d',2)}
+ for(let x of [266,808]){
+ b(x-6,470,200,139,'#12242e62',null)
+ deck(x,455,176,170,dark,['#c08c55','#b6804c','#c58f53'],20.5)
+ for(let q of [x+5,x+171]){line([q,457,q,624],ink,10);line([q,457,q,624],gold,5)}
+ }
+ for(let x of [446,801]){
+ line([x,614,x,711],ink,12);line([x,614,x,711],'#8f6841',8)
+ for(let y of [633,683])b(x-8,y,16,5,brass,ink,1)
+ b(x-50,697,100,28,iron,ink,3);for(let i=-42;i<=44;i+=12)b(x+i,702,6,18,ink,null)
+ b(x-49,698,98,26,null,gold,2)
+ }
+ c.restore()
+ const post=(h,rope=true)=>{b(-5,-h,10,h,oak);line([-2,-h+2,-2,-2],tan,2);o(0,-h,5.5,2.8,tan);if(rope){b(-6,5-h,12,6,brass);line([-5,8-h,5,8-h],ivory,1)}}
+ function bank(a,d,u,v,h){
+ let [x,y]=pos(a,d),[X,Y]=pos(u,v)
+ poly([x,y-h,X,Y-h,X,Y,x,y],d===40?'#624434':'#72523a')
+ for(let k=0;k<1;k+=.25){let t=h*k;line([x,y-t,X,Y-t],'#362724',1.6)}
+ rod([x,y-h,X,Y-h],tan,5)
+ let n=Math.round(Math.hypot(a-u,d-v)/105)
+ for(let k=0;k<=n;k++){let j=k/n;if(h>20||k&&k<n)spot(a+(u-a)*j,d+(v-d)*j,()=>post(h+5,false))}
+ }
+ bank(40,40,1220,40,39);bank(40,40,40,470,39);bank(40,610,40,1220,39)
+ for(let [l,r]of [[40,266],[442,808],[984,1220]]){
+ bank(l,610,r,610,11);for(let x=l+22;x<r-18;x+=75)if(x<552||x>705)spot(x,462,()=>post(18))
+ }
+ for(let x of [266,442,808,984]){let [a,d]=pos(x,460),[u,v]=pos(x,620);c.beginPath();c.moveTo(a,d-26);c.quadraticCurveTo((a+u)/2,(d+v)/2-7,u,v-26);form(null,ink,4);form(null,gold,2);for(let y of [460,620])spot(x,y,()=>post(32))}
+ for(let [x,y] of [[20,163],[23,212],[21,423],[23,742],[20,925],[21,980],[7,1175],[212,22],[600,20],[870,30],[1170,14],[1245,100],[1245,330],[1244,941],[1248,1000],[340,1243],[225,1244],[118,1244],[913,1243],[994,1244]])spot(x,y,()=>{
+ for(let j=-2;j<3;j++){let h=14+rnd()*22;poly([j*4,0,j*8,-h,j*4+4,-1],j%2?'#819054':'#58734d','#273e32',1)}
+ for(let j of [-5,6]){line([j,0,j*1.5,-28],'#adad64',1.8);b(j*1.5-2,-35,4,10,'#bb8446',dark,1,2)}
+ line([-13,1,-5,2,9,2,13,1],'#7ca9a1',1)
+ })
+ for(let x of [104,331,558,785,1012,1218]){spot(x,1220,()=>post(14,false));if(x!==558)spot(1220,x,()=>post(14,false))}
+ for(let x of [508,756])spot(x,487,()=>{b(-5,-51,10,53,ivory);for(let j=0;j<9;j++)b(-4,-49+5*j,j%2?4:8,2,red,null);o(0,1,11,2,null,'#aad8d4',1)})
+ }
+ function fish(x,y,s=1){at(x,y,()=>{c.scale(s,s);poly([-2,0,-6,-6,5,-6,2,0,6,10,4,20,0,24,-5,19,-6,11],'#8fbaa6');line([-3,14,3,13],ivory,2);o(-1,18,1,1,ink,null)})}
+ function tub(x,y){at(x,y,()=>{b(-14,-20,28,21,oak);for(let j=-10;j<14;j+=6)line([j,-18,j,-1],dark,1);for(let j of [-16,-6])b(-15,j,30,4,iron,ink,1);o(0,-20,14,5,tan);o(0,-20,10,3,dark,null)})}
+ function crate(x,y){at(x,y,()=>{b(-20,-29,40,30,oak);for(let a of [-17,-7,3,13])line([a,-26,a,-2],dark,1);rod([-17,-2,16,-25],tan,4);b(-21,-30,42,5,tan)})}
+ function cargo(){
+ shadow(37);b(-33,-12,66,12,dark);line([-32,-8,32,-8],tan,3)
+ b(-29,-37,58,25,sea);b(-30,-39,60,8,mint)
+ for(let x of [-21,16])b(x,-41,5,29,gold,dark,1)
+ line([-28,-20,28,-20],tan,2);b(-11,-33,22,20,red,ink,1)
+ poly([-7,-23,-2,-27,4,-25,8,-28,7,-19,4,-21,-2,-19],ivory,null)
+ for(let y of [-1,1]){b(-14,-45+y*3,27,6,ivory,dark,1,3);line([3,-47+y*3,3,-43+y*3],red,3)}
+ }
+ function prop(k){
+ if(!['skiff','sluice'].includes(k))shadow(k==='light'?10:['survey','tide-chart','bench','fishing-net','fish-rack'].includes(k)?45:32)
+ if(k==='light'||k==='torch'){
+ rod([0,0,0,-47],oak,5);let g=c.createRadialGradient(0,-44,1,0,-44,37);g.addColorStop(0,'#ffb434ab');g.addColorStop(1,'#ffab3200');o(0,-44,37,37,g,null)
+ b(-8,-53,16,21,brass);b(-5,-50,10,14,'#ffe49a',dark,1);line([0,-49,0,-37],'#fffbd0',3);poly([-11,-52,0,-61,11,-52],iron);o(0,-61,2,3,gold);return}
+ if(k==='fish-rack'||k==='fishing-net'){
+ for(let i of [-42,42])rod([i,0,i,-53],oak,6)
+ rod([-48,-49,48,-49],tan,5)
+ if(k==='fish-rack')for(let x=-30;x<=31;x+=15){line([x,-48,x,-35],gold);fish(x,-33,1+.16*Math.sin(x))}
+ else{for(let j=0;j<=6;j++){let y=-48+j*6;c.beginPath();c.moveTo(-39,y);c.quadraticCurveTo(0,y+16,39,y);form(null,gold,1.5)}
+ for(let x=-36;x<=36;x+=9){let y=-40-x*x/190;line([x,y,x,y+36],gold,1.4);if(x%18===0)o(x,y+36,3,3,iron)}}
+ for(let x of [-42,42])b(x-5,-51,10,8,brass);return}
+ if(k==='skiff'){
+ const [sx,sy]=pos(155,535),[ax,ay]=pos(e.x,e.y)
+ c.translate(sx-ax,sy-ay)
+ for(const [i,j,x] of [[-64,-22,62],[64,-20,137]]){
+ const [mx,my]=pos(x,462)
+ const a=mx-sx,d=my-sy-10
+ c.beginPath();c.moveTo(i,j+.355*i);c.quadraticCurveTo((i+a)/2,(j+.355*i+d)/2+9,a,d);form(null,ink,3.6);form(null,gold,1.7)
+ b(a-6,d-2,12,4,gold,ink,1)
+ }
+ c.transform(1,.355,0,1,0,0)
+ poly([-66,-23,-43,-6,36,-7,66,-20,43,3,-45,6],oak)
+ poly([-66,-23,-39,-32,46,-30,66,-20,38,-7,-42,-6],tan)
+ poly([-52,-21,-35,-28,42,-26,53,-21,34,-11,-38,-10],dark)
+ for(let x of [-29,13,34])b(x,-27,6,16,oak)
+ rod([-18,-36,16,-2],gold,2);poly([12,-2,15,-7,30,2,24,8],tan)
+ line([-41,9,-5,7,40,8],mint,1.2)
+ return}
+ if(k==='locker'){crate(-15,1);tub(18,2);return}
+ if(k==='tubs'){tub(-9,-6);tub(10,1);fish(4,-24,.5);fish(15,-21,.5);return}
+ if(k==='sluice'){
+ const [sx,sy]=pos(628,480),[ax,ay]=pos(e.x,e.y)
+ c.translate(sx-ax,sy-ay);c.transform(1,.355,0,1,0,0)
+ b(-43,-20,86,23,'#19373c')
+ poly([-42,-6,42,-6,41,7,33,14,16,15,9,12,-10,16,-33,12,-50,14,-42,5],'#499693',null)
+ for(let j=0;j<6;j++){c.beginPath();c.moveTo(-33+j*12,-2);c.quadraticCurveTo(-33+j*12,9,-43+j*12,12);form(null,'#95d5c9',2);o(-43+j*12,12,5,1.2,'#88bab2',null)}
+ c.translate(0,-10)
+ for(let x of [-49,49]){b(x-6,-59,12,73,oak);b(x-7,0,14,14,iron);o(x,6,2,2,gold);o(x,15,11,2,null,mint,1)}
+ b(-54,-57,108,10,tan);b(-43,-46,86,46,dark)
+ for(let j=0;j<4;j++)b(-42,-45+j*11,84,10,oak,dark,1)
+ for(let x of [-31,31])b(x-3,-47,6,47,iron)
+ c.transform(1,-.355,0,1,0,0);rod([0,-24,0,-75],iron,5)
+ o(0,-54,20,20,null,ink,7);o(0,-54,20,20,null,gold,4)
+ for(let i=0;i<6;i++)rod([0,-54,22*Math.cos(i*1.047),-54+22*Math.sin(i*1.047)],brass,2)
+ o(0,-54,6,6,iron);o(0,-54,3,3,gold);return}
+ if(k==='survey'||k==='tide-chart'||k==='bench'){
+ for(let x of [-38,38]){b(x-4,-28,8,30,oak);b(x-5,-4,10,6,iron)};b(-34,-13,68,5,dark)
+ b(-47,-27,94,10,oak);poly([-47,-26,-38,-42,38,-42,47,-26],tan)
+ if(k==='survey'){
+ b(-39,-77,78,37,iron)
+ for(let j=-3;j<=3;j++){let h=15+10*Math.sin(j*1.3);b(j*9-2,-72,5,28,ivory,ink,.8);b(j*9-2,-45-h,5,h,mint,null);b(j*9-3,-74,7,4,tan,ink,1)}
+ b(-37,-52,74,4,tan,dark,1);for(let a of [-33,33])b(a,-42,4,7,oak)
+ b(-43,-80,86,5,tan)
+ }else if(k!=='bench'){
+ b(-40,-83,80,47,dark);b(-36,-79,72,39,ivory)
+ for(let x of [-32,-13,6,25])line([x,-78,x,-41],'#c49a69',.7)
+ line([-32,-70,-22,-66,-19,-59,-2,-61,7,-49,27,-45],sea,4);line([-4,-62,13,-72,30,-67],sea,2)
+ for(let x of [-18,7,24])o(x,x===-18?-60:-49,2,2,red,null)
+ o(22,-68,7,7,null,dark,1);poly([22,-77,25,-67,22,-60,19,-67],red,null);b(-43,-85,86,5,tan)
+ }else{
+ b(-42,-53,47,12,iron);for(let j=-34;j<4;j+=10){b(j,-66,7,21,ivory);b(j+1,-61,5,13,j%3?oak:dark,null)}
+ rod([24,-65,8,-27],gold,3);rod([24,-65,38,-27],gold,3);rod([24,-65,21,-27],tan,2);b(11,-70,27,8,brass);o(33,-66,5,5,sea)
+ }
+ poly([-33,-37,-1,-37,3,-28,-37,-28],ivory,dark,1);line([-25,-30,-15,-35,-10,-31],sea,1)
+ o(-29,-39,5,4,iron);line([-30,-41,-18,-54],ivory,3);return}
+ if(k==='standard'){rod([0,0,0,-94],oak,5);b(-11,-10,22,12,iron);poly([0,-92,46,-87,39,-71,47,-51,0,-56],sea);line([2,-60,39,-56],gold,2);poly([7,-69,16,-77,30,-75,33,-70,18,-71,25,-66,11,-66],gold,null);o(17,-74,1.4,1.4,ink,null);o(0,-95,5,5,gold);return}
+ if(k==='cot'){b(-39,-18,78,17,dark);b(-37,-24,74,18,'#ccac73');b(-16,-24,49,18,sea);line([-10,-21,-10,-9,27,-9],mint);b(-34,-27,15,17,ivory,ink,1,5);for(let x of [-37,33])b(x,-14,5,16,tan);return}
+ if(k==='samples'){b(-23,-15,46,14,oak);for(let i=0;i<5;i++){let x=-20+i*8;b(x,-23,7,18,ivory);b(x+1,-17,5,11,[dark,red,tan,iron,sea][i],null)}return}
+ if(k==='shell-hoard'||k==='reed-nest'){o(0,-7,31,11,'#bb8c4b');o(0,-9,27,8,dark);for(let i=-2;i<3;i++)o(i*9,-10-i%2*4,6,5,k==='shell-hoard'?ivory:mint);for(let i=-25;i<=25;i+=6)line([i,-5,i+4,1],gold);return}
+ throw Error('Unpainted prop '+k)
+ }
+ function croc(){
+ let boss=e.roomCaptain,r=e.ranged,hide=boss?'#437465':r?'#658066':'#788748',hi=boss?'#7fab80':r?'#91a775':'#afaf60',low='#3d5241'
+ const shape=(a,f,s=ink,w=1.7)=>{c.beginPath();c.moveTo(...a[0]);for(let i=1;i<a.length;i++){let q=a[i];if(q.length===6)c.bezierCurveTo(...q);else if(q.length===4)c.quadraticCurveTo(...q);else c.lineTo(...q)}c.closePath();form(f,s,w)}
+ o(1,3,43,6,'#101c2070',null)
+ for(let x of [-16,17])b(x,-7,11,10,low)
+ shape([[-13,-23],[-45,-18,-38,-8,-66,-19],[-58,-4,-40,2,-19,-4],[11,0],[28,-9],[21,-25]],hide)
+ line([-57,-12,-44,-9,-31,-13],hi,2)
+ for(let j=-4;j<4;j++){let x=j*8-11,y=-25+.009*(x+6)**2;poly([x,y+4,x+3,y-(boss?8:4),x+9,y+3],boss?brass:low)}
+ shape([[-32,-11],[-31,-32,9,-35,24,-19],[25,-7],[9,0,-23,-2,-32,-11]],hide)
+ shape([[-19,-8],[-5,-7,16,-13,27,-10],[21,1,-16,3,-19,-8]],'#c2b379')
+ for(let x of [-22,-7,6])o(x,-20,3,2,hi,null)
+ for(let x of [-20,14]){
+ shape([[x+8,-15],[x+13,-11,x+4,-6],[x+5,-1],[x+12,3],[x-3,4],[x-6,-1,x-5,-10],[x-4,-15,x+8,-15]],hide)
+ line([x-3,-10,x+3,-8,x+6,-11],hi,2)
+ for(let j=0;j<3;j++)poly([x+j*4,1,x+4+j*4,5,x-2+j*4,4],ivory,ink,.9)
+ }
+ shape([[15,-24],[17,-34,28,-35,32,-24],[41,-20,53,-26,54,-16],[54,-8,42,-6,29,-8],[19,-9,15,-15,15,-24]],hide)
+ shape([[23,-13],[40,-11,52,-16],[55,-4,31,-2,23,-13]],'#cfba79')
+ for(let x of [30,39,47])poly([x-3,-13,x,-8,x+2,-14],ivory,ink,1)
+ o(24,-24,5,5,gold);o(25,-24,1.6,3.4,ink,null);line([18,-30,28,-28],hi,2.5);o(49,-19,2,1.3,ink,null)
+ for(let x of [32,38,43])o(x,-17,1.4,1,hi,null)
+ rod([-15,-26,8,-7],dark,5);rod([9,-26,-10,-8],oak,4)
+ if(r){b(-17,-21,21,14,dark);b(-17,-22,21,8,tan);b(-9,-17,5,5,gold)}
+ else {poly([-16,-23,1,-22,3,-12,-5,-6,-16,-11],iron);line([-12,-19,-1,-17,-5,-11],mint,2)}
+ if(boss){
+ poly([-24,-24,-18,-38,4,-40,18,-30,10,-19,-5,-23],sea);line([-19,-27,-16,-35,1,-37,13,-30],gold,2)
+ for(let j=0;j<3;j++)poly([-18+j*7,-35,-20+j*7,-46-j%2*4,-12+j*7,-37],ivory)
+ o(4,-22,8,8,gold);o(4,-22,5,5,sea);poly([6,-27,6,-21,1,-17,2,-23],ivory,null)
+ poly([16,-24,22,-15,31,-8,43,-7,40,-2,22,-5,13,-16],brass);line([17,-18,23,-10,36,-6],gold,2)
+ for(let x of [-20,-14])rod([x,-30,x-6,-13],tan,3)
+ }
+ }
+}
+
   const archiveArt = (() => {
     'use strict';
     const ink = '#20262a',
@@ -1315,7 +1522,7 @@
     'side-march-watchhouse',
   ]);
   function hasInteriorFloor(id) {
-    return id === 'archive' || furnishedFloors.has(id);
+    return id==='supply-march'||id === 'archive' || furnishedFloors.has(id);
   }
   // Shift only the six reviewed, nonblocking decorations on the renderer's
   // private copy. Both Canvas and Pixi depth-sort this copy.
@@ -1753,6 +1960,7 @@
   // Project the entire room from one origin. Fixed-seed grain and mortar stay
   // registered when the camera moves or the backing store is rebuilt.
   function drawInteriorFloor(c, p, id, size) {
+    if(id==='supply-march')return depot(c,p);
     if (id === 'archive') return archiveFloor(c, p, size);
     if (!hasInteriorFloor(id)) return;
     c.save();
@@ -1966,6 +2174,7 @@
   }
 
   function draw(ctx, e, p, region = 0, rescued = false, ambientLayer = null) {
+    if(e.marchDepot)return depot(ctx,p,e);
     if (archiveArt.draw(ctx, e, p)) return;
     if (e.furnishingZone && e.renderKind === 'prop')
       return drawFurnishing(ctx, e, p, e.furnishingZone);
--- a/src/prototype/renderer.js
+++ b/src/prototype/renderer.js
@@ -1141,7 +1141,7 @@
       if (littlePlant) { rx = 7; ry = 2; }
       // The farmyard painter now supplies small contact at actual posts and
       // timbers. Generic entity-sized bubbles would double those contacts.
-      const selfGrounded = e.id === 'archive-ledger' || e.archiveArt || e.furnishingZone || e.roostWall || String(e.greenwoodFacility || '').startsWith('thorn-') ||
+      const selfGrounded = e.marchDepot || e.id === 'archive-ledger' || e.archiveArt || e.furnishingZone || e.roostWall || String(e.greenwoodFacility || '').startsWith('thorn-') ||
         (e.stronghold === 'raider-drill-redoubt' && e.structure === 'stockade');
       const treasuryServiceProp = /^stronghold-treasury-yard-prop-/.test(String(e.id || ''));
       if (treasuryServiceProp) { rx = 11; ry = 3; }
@@ -2572,6 +2572,7 @@
       };
       if (renderKind === 'prop') PrototypeVisuals.furnishProp?.(visual, game.zoneId);
       if (game.zoneId === 'archive' && renderKind === 'prop') PrototypeVisuals.archiveArt.place(visual);
+      if (game.zoneId==='supply-march' && (renderKind==='prop' || (renderKind==='npc' && e.kind==='bundle') || (renderKind==='enemy' && e.roomGuard && e.species==='mireling'))) visual.marchDepot=true;
       const registered = PrototypeSprites?.definitionFor?.(
         visual,
         game.regionIndex(),
@@ -2627,6 +2628,11 @@
         !game.bundleCollected(e)
       ) {
         ctx.save();
+        if(e.marchDepot){
+          ctx.translate(p.x,p.y-63);
+          ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(0,-7);ctx.lineTo(6,0);ctx.lineTo(0,7);ctx.closePath();
+          ctx.lineWidth=2;ctx.strokeStyle='#332920';ctx.stroke();ctx.fillStyle='#ffe29a';ctx.fill();ctx.restore();return;
+        }
         ctx.strokeStyle = '#e7d59aa8';
         ctx.lineWidth = 1.4;
         ctx.beginPath();
--- a/src/prototype/combat-visuals.js
+++ b/src/prototype/combat-visuals.js
@@ -460,7 +460,7 @@
       dx = Math.max(0, Math.abs(dx) - t.length / 2);
       dangerRadius = t.halfWidth || 28;
     }
-    const reach = dangerRadius + trapRevealMargin;
+    const reach = dangerRadius + (game.zoneId==='supply-march'?185:trapRevealMargin);
     return dx * dx + dy * dy <= reach * reach;
   }
   function ground(ctx, screen, game, pass = 'fill', time = 0, frameWarningShapes = null) {
@@ -521,7 +521,7 @@
         } else if (active)
           for (let j = 0; j < 7; j++) {
             const q = screen({ x: t.x - t.length * 0.4 + (j * t.length * 0.8) / 6, y: t.y });
-            ctx.strokeStyle = j % 2 ? '#ffc987' : '#f59361';
+            ctx.strokeStyle = game.zoneId==='supply-march' ? (j%2?'#c1fffa':'#5fd3dd') : j % 2 ? '#ffc987' : '#f59361';
             ctx.lineWidth = 2;
             ctx.beginPath();
             ctx.moveTo(q.x, q.y);
--- a/src/prototype/world.js
+++ b/src/prototype/world.js
@@ -1883,7 +1883,7 @@
               key = Math.floor(home.x / 350) + ':' + Math.floor(home.y / 350);
             if (!cells.has(key)) cells.set(key, home);
           }
-          for (const [key, home] of cells)
+          if(z.id!=='supply-march') for (const [key, home] of cells)
             putLight(
               'owner-occupied-light-' + z.id + '-' + key,
               home,
```

## render
```js
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),base=process.argv[2]==='old',path=base?'./a968/src/prototype/':'./tidal/',C=require(path+'engine'),V=require(path+'visuals'),FX=require(path+'combat-visuals'),Renderer=require(path+'renderer'),g=new C('normal','mage',()=>.73);
const assert=require('node:assert/strict')
g.enter('supply-march');let z=g.zone();g.s.clock=285;g.updateNight()
const render=(name,x,y,scale,w=830,h=420,ox=w/2,oy=h/2+36)=>{
let dx=g.hero.x-x,dy=g.hero.y-y,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
let r=Renderer.create({canvas,ctx,getGame:()=>g,platform:{cameraZoom:scale,cameraAnchor:()=>({x:ox+scale*.76*(dx-dy),y:oy+scale*.27*(dx+dy)})},Campaign:C,PrototypeVisuals:V,PrototypeCombatVisuals:FX,now:()=>16000,chargePresentation:()=>null,isPaused:()=>false});
let before=JSON.stringify(g.s);r.draw();assert(before===JSON.stringify(g.s));fs.writeFileSync(name+'.png',canvas.toBuffer('image/png'))}
if(base)render('before',450,450,1.45,2800,950,1400,550)
else{
render('Mirejaw-expanded',630,630,1.45,2800,1220,1400,662)
render('boat',222,495,2.2);render('gate',650,511,2.25)
Object.assign(g.hero,{x:389,y:684});g.s.party=[]
z.clock=.7;render('warning',445,712,2.3)
z.clock=2.2;render('burst',445,712,2.3)}
```

## check
```js
const C=require('./tidal/engine'),assert=require('node:assert/strict');
for(let mode of ['normal','nightmare']){
const g=new C(mode,'mage',()=>.73);g.enter('supply-march');let z=g.zone();
for(let x of [110,348,612,900,1080])assert.equal(g.blocked(x,541,'supply-march',15),![348,900].includes(x));
for(let n of [...z.npcs,...z.enemies]){let end=g.route({x:100,y:100},n).at(-1);assert(Math.hypot(end.x-n.x,end.y-n.y)<3)}
console.log(mode,z.npcs.length,z.enemies.length)}
```

## boards
```js
const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas'),C=require('./a968/src/prototype/engine'),V=require('./a968/src/prototype/visuals'),g=new C('normal','mage',()=>.73);
g.enter('supply-march');const z=g.zone();
let c,t,W,H;const dark='#102422',gold='#efc77d',mint='#94cec0',ivory='#faf1da',dim='#ccdad4';
function box(x,y,w,h,f){t.fillStyle=f;t.fillRect(x,y,w,h)}
function label(x,y,s,size=26,f=ivory,b=false){t.fillStyle=f;t.font=(b?'bold ':'')+size+'px "DejaVu Sans"';if(t.measureText(s).width+x>W-25)console.log('overflow',s);t.fillText(s,x,y)}
function page(w,h,title,sub,n){W=w;H=h;c=createCanvas(w,h);t=c.getContext('2d');box(0,0,W,H,dark);label(45,47,'FLOODED MARCHES     /     MIREJAW’S TREASURY                                          '+n+'     /     03',22,mint,true);label(42,111,title,48,ivory,true);label(45,158,sub,25,dim)}
function save(s){label(45,H-29,'SIBDLP     /     Based on #968    ·    3dcb0680     /     Native Canvas diagnostic     /     Local preview only',21,mint);fs.writeFileSync('Mirejaw-'+s+'.png',c.toBuffer('image/png'))}
const New=require('./tidal/engine'),N=require('./tidal/visuals'),ng=new New('normal','mage',()=>.73);ng.enter('supply-march');const nz=ng.zone()
async function shot(n,x,y){t.drawImage(await loadImage(n+'.png'),x,y)}
function item(v,e,k,x,y,s){t.save();t.translate(x,y);t.scale(s,s);v.draw(t,{...e,renderKind:k,marchDepot:v===N},{x:0,y:0},1);t.restore()}
;(async()=>{
page(2800,2565,'Mirejaw’s Treasury','Before and after at the same camera zoom. The party enters at the top of each view.','01')
label(48,223,'BEFORE     /     900 × 900',34,gold,true);await shot('before',0,245)
label(48,1258,'AFTER     /     1,260 × 1,260',34,gold,true);await shot('Mirejaw-expanded',0,1280)
save('comparison')
page(1740,1830,'The sluice and the pressure traps','The two bridges cross the same channel. A pair of grates on the far bank releases water in alternation.','02')
for(let [i,[n,a,d]] of [
['boat','Mooring','The skiff is tied to two posts beside the first bridge.'],
['gate','Flow control','Twin gauges show the water level at the gate.'],
['warning','Two seconds of warning','The dashed line shows the reach of the next burst.'],
['burst','Discharge','A direct hit pushes the target away from the grate.']
].entries()){
let x=32+(i%2)*846,y=220+572*Math.floor(i/2);label(x,y,a,27,gold,true);await shot(n,x,y+16);label(x,y+477,d,23,ivory)}
label(35,1362,'Mirejaw’s landing and Direjaw’s workbench',29,gold,true)
for(let [i,[k,a]] of [['tide-chart','Channel chart'],['fish-rack','Drying rack'],['survey','Water samples'],['bench','Surveying station']].entries()){
let x=32+i*423;box(x,1394,407,258,'#43574e');item(N,nz.props.find(e=>e.structure===k),'prop',x+202,1610,2.25);label(x+7,1695,a,24,mint,true)}
save('waterworks')
page(1740,1650,'Direjaw and his garrison','Compare each row at the same scale. The captain retains his 1.18× size.','03')
for(let j=0;j<2;j++){
let v=j?N:V,zone=j?nz:z,x=370+j*675;
label(x,234,j?'AFTER':'BEFORE',26,gold,true)
for(let [i,[a,idx]] of [['Direjaw',3],['Melee guard',0],['Ranged lookout',6],['Supply cache',-1]].entries()){
let y=260+i*318;box(x,y,656,298,'#40544d')
if(!j){label(39,y+128,a,28,ivory,true);label(39,y+175,['Captain','Four posts','Three posts','One of three caches'][i],24,mint)}
let obj=idx<0?zone.npcs.find(n=>n.kind==='bundle'):zone.enemies[idx]
item(v,obj,idx<0?'npc':'enemy',x+340,y+(idx<0?211:idx===3?202:183),3.45*(obj.visualScale||1))}}
save('garrison')
})()
```
