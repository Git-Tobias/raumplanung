// Coordinates follow the supplied drawing. Furniture dimensions are in centimetres.
const px=.825
type Region=[number,number,number,number]
type Zone={name:string,area:string,parts:Region[],label:[number,number],color:string}
const zones:Zone[]=[
 {name:'Wohn- & Esszimmer',area:'32,50',parts:[[165,171,333,360],[198,531,300,50],[176,581,322,276]],label:[350,498],color:'#f4ead8'},
 {name:'Sportzimmer',area:'12,26',parts:[[713,141,300,268],[713,409,94,41]],label:[850,254],color:'#e4eee6'},
 {name:'Flur',area:'6,43',parts:[[498,459,309,116],[498,575,164,63],[526,449,66,10],[722,449,68,10]],label:[591,558],color:'#f3f0e9'},
 {name:'Bad',area:'3,32',parts:[[817,460,199,115]],label:[908,516],color:'#deeef1'},
 {name:'Schlafzimmer',area:'16,53',parts:[[673,585,343,332],[717,575,69,10]],label:[749,738],color:'#ede8f1'},
 {name:'Küche',area:'5,70',parts:[[507,648,97,104],[507,680,155,236],[498,752,9,105]],label:[553,774],color:'#f6e5d8'}
]
const walls:Region[]=[
 [144,151,73,20],[445,151,81,20],[144,151,21,156],[144,447,21,104],[144,531,54,20],[144,560,54,21],[144,560,32,69],[176,539,22,42],[156,838,20,40],[156,857,51,21],[416,857,91,21],
 [498,151,28,308],[498,459,10,54],[498,546,10,15],[498,632,9,119],[498,638,174,10],[487,857,19,80],[487,916,46,21],[624,916,113,21],[604,644,10,36],[604,676,58,5],[662,575,11,343],[662,575,55,10],[786,575,41,10],[873,575,81,10],[1012,575,24,10],[1016,548,20,389],[920,917,116,20],
 [592,439,120,20],[692,121,21,338],[692,121,47,20],[947,121,87,20],[1013,121,21,309],[807,409,227,21],[807,409,20,51],[790,449,37,11],[807,459,10,34],[807,543,10,42],[807,440,229,20],[1016,440,20,32]
]
const windows2:Region[]=[[217,159,228,7],[153,307,7,140],[165,629,7,209],[207,859,160,7],[533,920,91,7],[737,920,183,7],[739,130,208,7],[1021,472,7,76],[827,577,46,6]]
// Hinge, closed leaf vector, open leaf vector.
const doors:number[][]=[[526,449,66,0,0,72],[722,450,68,0,0,73],[807,493,0,50,-46,0],[786,575,-69,0,0,-64],[1013,575,-59,0,0,-55],[416,857,-66,0,0,-62]]
type Spec=[string,string,number,number,number,string]
const catalog:Spec[]=[
 ['Sofa','sofa',220,90,84,'#79a69d'],['Ottomane','pad',90,110,44,'#79a69d'],['Sessel','sofa',85,85,89,'#cd9272'],['Couchtisch','table',110,65,43,'#c79c70'],['TV-Board','tv',180,45,52,'#ba9166'],['Sideboard','cab',140,45,85,'#d9b688'],['Regal','shelf',90,35,180,'#c99c71'],['Esstisch','table',160,90,76,'#cda373'],['Stuhl','chair',46,50,86,'#75a59a'],
 ['Einzelbett','bed',90,200,65,'#8faabc'],['Doppelbett','bed',180,200,85,'#90a8bd'],['Kleiderschrank','cab',180,60,220,'#c3aea0'],['Nachttisch','cab',45,42,50,'#c29b79'],['Kommode','cab',100,48,90,'#cea87e'],['Schreibtisch','table',140,70,75,'#bf9d72'],['Bürostuhl','chair',64,64,108,'#779194'],['Spielzeugkiste','pad',80,40,45,'#d9a669'],
 ['Garderobe','cab',90,45,190,'#b49a7e'],['Schuhschrank','cab',90,33,96,'#ceaa82'],['Sitzbank','pad',100,40,45,'#839c88'],
 ['Waschtisch','sink',90,45,85,'#b8ced2'],['Badschrank','cab',55,38,172,'#a1bec4'],['WC','wc',40,65,46,'#c2d6dc'],['Dusche','pad',90,90,10,'#aed1d8'],['Badewanne','sink',170,75,60,'#a8cbd3'],['Waschmaschine','washer',60,60,85,'#afc2c7'],
 ['Kühlschrank','fridge',65,70,190,'#afbdc0'],['Küchenzeile','cab',180,60,91,'#b8aa96'],['Spüle','sink',80,60,91,'#a0b7bc'],['Herd','hob',60,60,91,'#67767a'],['Geschirrspüler','washer',60,60,85,'#b1bfc1'],['Kücheninsel','cab',140,80,92,'#bf9367'],
 ['Teppich','rug',200,140,2,'#d4ab93'],['Pflanze','plant',42,42,98,'#67997c'],['Freies Möbel','cab',80,50,80,'#b1a3b7'],['Stehlampe','lamp',38,38,155,'#e1b45c'],['Hocker','pad',42,42,45,'#be997d'],['Wickeltisch','cab',95,77,97,'#bcac97']
]
const suggestions=[[0,1,2,3,4,5,6,7,8],[9,11,14,15,16,37,6],[17,18,19,13],[20,21,22,23,24,25],[10,12,11,13,9],[26,27,28,29,30,31,7,8]]
type Furn={gym?:number,assembled?:boolean,price?:number,product?:string,name:string,k:number,x:number,z:number,w:number,d:number,h:number,r:number,color:string,off:boolean}
function makeItem(k:number,x:number,z:number):Furn{
 const [name,,w,d,h,color]=catalog[k]
 return {k,name,x,z,w,d,h,color,r:0,off:false}
}
function furnished(){
 const list:Furn[]=[]
 function put(k:number,x:number,y:number,w:number,d:number,r=0,name=''){
  const item=makeItem(k,x+w/2,y+d/2)
  Object.assign(item,{w:Math.round((r%2?d:w)/px),d:Math.round((r%2?w:d)/px),r,name:name||item.name})
  list.push(item)
 }
 put(0,165,186,65,276,3);put(1,230,202,43,89,0,'Sofaverlängerung');put(2,270,180,111,107)
 put(3,281,287,56,96,1);put(4,457,240,39,156,1);put(5,464,423,32,120,1);put(6,165,467,39,63,3)
 put(13,198,540,82,65);put(5,458,671,38,72,1);put(7,247,637,84,147,1)
 put(8,269,621,40,49);put(8,269,752,40,49,2);put(8,230,691,49,40,3);put(8,299,691,49,40,1)
 put(9,713,146,72,173);put(14,955,174,55,101,1);put(11,967,275,43,134,1);put(13,861,359,106,50,2);put(12,805,372,53,37,2)
 put(17,615,464,80,37);put(20,819,460,75,32)
 put(10,810,693,200,173,1);put(11,824,587,168,62);put(12,989,649,27,40);put(4,674,594,41,123,3);put(13,674,780,50,129,3)
 put(26,507,650,53,61);put(27,626,683,36,197,1,'Küchenzeile rechts');put(29,605,714,21,48,1);put(28,605,762,21,103,1);put(27,506,864,150,52,2,'Küchenzeile am Fenster')
 return list
}
function footprint(a:Furn):Region{
 const w=(a.r%2?a.d:a.w)*px,d=(a.r%2?a.w:a.d)*px
 return [a.x-w/2,a.z-d/2,w,d]
}
function inside(x:number,z:number,parts:Region[]){return parts.some(([u,v,w,d])=>x>=u&&x<=u+w&&z>=v&&z<=v+d)}
function whichRoom(a:Furn){return zones.findIndex(r=>inside(a.x,a.z,r.parts))}
function overlap(a:Region,b:Region,pad=.7){return a[0]+pad<b[0]+b[2]&&b[0]+pad<a[0]+a[2]&&a[1]+pad<b[1]+b[3]&&b[1]+pad<a[1]+a[3]}
function validItems(items:Furn[]){
 return Array.isArray(items)&&items.length<=500&&items.every(a=>a&&Number.isInteger(a.k)&&catalog[a.k]&&typeof a.name==='string'&&a.name.length<=60&&typeof a.off==='boolean'&&/^#[a-f0-9]{6}$/i.test(a.color)&&[0,1,2,3].includes(a.r)&&[a.w,a.d,a.h].every(n=>Number.isFinite(n)&&n>0&&n<=1200)&&[a.x,a.z].every(n=>Number.isFinite(n)&&Math.abs(n)<5000))
}

function apartmentGraph(items:Furn[],high:boolean,finish=3,walkMode=false):Shape[]{
 const shapes:Shape[]=[]
 let device=-1
 function block(x:number,z:number,y:number,w:number,d:number,h:number,color:number,angle=0,axis=-1){
  shapes.push({device,x:(x-144)/px/100,z:(z-121)/px/100,y:y/100,w:w/100,d:d/100,h:h/100,roll:0,tilt:0,axis,angle,surface:{color,roughness:.72,metalness:.06}})
 }
 for(const zone of zones)for(const [x,z,w,d] of zone.parts)block(x+w/2,z+d/2,-3,w/px,d/px,6,zone===zones[1]?0x59666c:zone===zones[3]?0xbbcfd1:([0xdebd8d,0x936548,0xb6b8b6][finish]??parseInt(zone.color.slice(1),16)))
 // Narrow seams in the rubber gym floor.
 for(const [x,z,w,d] of zones[1].parts){
  for(let u=50*px;u<w;u+=50*px)block(x+u,z+d/2,.05,.45,d/px,.1,0x3e4b51)
  for(let u=50*px;u<d;u+=50*px)block(x+w/2,z+u,.05,w/px,.45,.1,0x3e4b51)
 }
 if(walkMode)block(590,529,293,892/px,816/px,6,0xf7f4ed)
 const H=high?290:44
 for(const [x,z,w,d] of walls){
  block(x+w/2,z+d/2,H/2,w/px,d/px,H,0xe2dbcf)
  block(x+w/2,z+d/2,4,w/px+2,d/px+2,8,0xf6f1e7)
  if(high)block(x+w/2,z+d/2,286,w/px+1,d/px+1,7,0xf8f4ec)
 }
 for(const [x,z,w,d] of windows2){
  const Y=high?90:26
  block(x+w/2,z+d/2,Y/2,w/px,d/px,Y,0xaabdc1)
  block(x+w/2,z+d/2,Y,w/px+4,d/px+4,3,0xf5f2ea)
  if(high){
   block(x+w/2,z+d/2,179,w/px,d/px,175,0xc0eaff)
   block(x+w/2,z+d/2,278,w/px,d/px,24,0xe2dbcf)
   for(const q of [0,.5,1])block(x+(w>d?w*q:w/2),z+(w>d?d/2:d*q),179,w>d?5:12,w>d?12:5,176,0xfffcf4)
  }
 }
 items.forEach((a,i)=>{
  if(a.off||a.gym!==undefined)return
  device=i
  const {w,d,h}=a,u=a.r*Math.PI/2,col=parseInt(a.color.slice(1),16),kind=catalog[a.k][1],wood=0x9b7856,trim=0x41494b,white=0xf5f1e9
  function b(x:number,y:number,z:number,bw:number,bh:number,bd:number,c=col,axis=-1){
   block(a.x+px*(x*Math.cos(u)-z*Math.sin(u)),a.z+px*(x*Math.sin(u)+z*Math.cos(u)),y,bw,bd,bh,c,-u,axis)
  }
  if(kind==='bed'){
   b(0,h*.24,0,w,h*.48,d);b(0,h*.5,-d*.47,w,h,d*.06);b(0,h*.55,0,w*.96,h*.17,d*.91,white)
   b(0,h*.66,d*.125,w*.97,h*.13,d*.68)
   for(const q of [-1,1])b(q*w*.23,h*.71,-d*.32,w*.42,h*.16,d*.17,white)
  }else if(kind==='sofa'){
   b(0,h*.22,0,w*.97,h*.35,d*.95);b(0,h*.65,-d*.42,w,h*.68,d*.16)
   const seats=Math.max(1,Math.min(5,Math.round(w/76)))
   for(let j=0;j<seats;j++){
    const mid=((j+.5)/seats-.5)*w*.78
    b(mid,h*.48,d*.11,w*.758/seats,h*.21,d*.75)
    b(mid,h*.78,-d*.27,w*.755/seats,h*.42,d*.18)
   }
   for(const q of [-1,1])for(const p of [-1,1])b(q*w*.42,h*.05,p*d*.4,5,h*.1,5,wood)
   for(const q of [-1,1])b(q*w*.445,h*.61,0,w*.11,h*.24,d)
  }else if(kind==='table'||kind==='chair'){
   const H=kind==='chair'?h*.53:h
   b(0,H*.94,0,w,H*.12,d)
   for(const q of [-1,1])for(const p of [-1,1])b(q*w*.42,H*.45,p*d*.42,Math.min(w*.1,6),H*.9,Math.min(d*.1,6),wood)
   if(kind==='chair'){b(0,h*.83,-d*.45,w,h*.34,d*.1);for(const q of [-1,1])b(w*.4*q,h*.62,-d*.45,3,h*.3,3,wood)}
  }else if(kind==='lamp'||kind==='plant'){
   const diameter=Math.min(w,d)
   b(0,h*.15,0,diameter*.7,h*.3,diameter*.7,wood,2)
   b(0,h*.54,0,4,h*.58,4,trim)
   b(0,h*.79,0,diameter,h*.42,diameter,col,2)
  }else{
   b(0,h/2,0,w,h,d)
   if(kind==='tv'){b(0,h+w*.22,0,w*.8,w*.44,4,trim);b(0,h+w*.22,2.1,w*.75,w*.4,1,0x263645)}
   if(kind==='sink'||kind==='wc'){
    b(0,h,0,w,2,d,white);b(0,h+1.1,0,w*.74,.6,d*.65,0xa9bbc0)
    if(kind==='sink'){b(0,h+9,-d*.4,3,17,3,0xa9bbc0);b(0,h+17,-d*.28,3,3,d*.28,0xa9bbc0)}
   }
   if(kind==='cab'||kind==='fridge'||kind==='tv'){
    b(0,h*.5,d*.501,1,h*.98,1,wood)
    b(0,h*.035,0,w*.98,h*.07,d*1.01,wood)
    b(0,h*.99,0,w*1.01,h*.02,d*1.01,0xdac6a9)
   }
   if(kind==='hob')for(const q of [-1,1])for(const p of [-1,1])b(q*w*.23,h,p*d*.23,Math.min(w,d)*.36,2,Math.min(w,d)*.36,trim,2)
   if(kind==='shelf')for(let q=1;q<=4;q++)b(0,h*q/5,d*.5,w*.94,h*.16,1,wood)
   if(kind==='cab'||kind==='fridge')for(const p of [-1,1])b(p*w*.06,h*.65,d*.51,2,h*.14,2,trim)
   if(kind==='washer')b(0,h*.46,d*.5,w*.65,3,w*.65,trim,1)
  }
 })
 for(const [x,z,dx,dz,u,v] of doors){
  if(high){
   block(x+dx/2,z+dz/2,248,Math.abs(dx)/px||10,Math.abs(dz)/px||10,84,0xe2dbcf)
   block(x+dx/2,z+dz/2,203,Math.abs(dx)/px||14,Math.abs(dz)/px||14,6,0xfbf5e9)
   for(const q of [0,1])block(x+q*dx,z+q*dz,101,dx?5:14,dz?5:14,202,0xfbf5e9)
   block(x+u*.88,z+v*.88,100,u?12:10,v?12:10,3,0xba965c)
  }
  const w=Math.abs(u)||3,d=Math.abs(v)||3
  block(x+u/2,z+v/2,high?100:14,w/px,d/px,high?200:28,0xc79967)
 }
 const equipment=gymArray(items)
 const rowing=equipment[4].assembled===true
 const models=equipment.map((a,i)=>i===5||i===9?a:{...a,w:i===4&&rowing?61:data[i][3],d:i===4&&rowing?244:data[i][4]})
 for(const shape of graph({W:362,D:324,H:290,A:models,rowing},1,0,new Set<number>())){
  if(shape.device<0)continue
  const source=items.find(a=>a.gym===shape.device)!
  const a=equipment[shape.device],model=models[shape.device],rot=source.r%2
  if(a.w!==model.w||a.d!==model.d){
   const sx=a.w/model.w,sz=a.d/model.d
   shape.x=a.x/100+(shape.x-a.x/100)*(rot?sz:sx)
   shape.z=a.z/100+(shape.z-a.z/100)*(rot?sx:sz)
   if(shape.axis===-1||shape.axis===3){shape.w*=sx;shape.d*=sz}
   else if(shape.axis===0)shape.h*=sx
   else if(shape.axis===1)shape.h*=sz
  }
  shape.x+=(713-144)/px/100;shape.z+=(141-121)/px/100
  shape.device=items.findIndex(o=>o.gym===shape.device)
  shapes.push(shape)
 }
 return shapes
}

const data:[string,number,number,number,number,number,string][]=[
['Power Rack',298,162,119,117,1,'ATX PRX-510-XS · 195 cm hoch. Die goldene 220-cm-Stange dreht sich mit dem Rack.'],
['Bank',276,162,64,130,1,'ATX MBX-610 · flach dargestellt.'],
['Echo Bike',43,76,75,140,0,'Rogue Echo V3 als Annahme.'],
['Zwift Ride',119,75,62,136,0,'KICKR CORE · geschätztes Außenmaß.'],
['RowErg',184,50,64,84,0,'PM5 · Standardbeine angenommen.'],
['14 KB',204,299,168,48,0,'Zwei Reihen am Boden · 3 Competition und 11 weitere Kugeln. Je 24 × 24 cm angenommen.'],
['Yaheetech',38,198,94,70,1,'94 × 33 × 30 cm, 7,7 kg. Mit Hex Bar und HQ Germany SZ-Stange vorläufig 70 cm tief. Fester Standort. Max. 136 kg angegeben, höhere Standlast unbestätigt.'],
['Hop-Sport',260,27,84,46,0,'HS-1008A · 46 cm Tiefe × 84 cm Breite × 66 cm Höhe. Unbeladen.'],
['Brandson',118,167,60,27,0,'Bodenventilator · 60 × 27 × 56 cm.'],
['5 KB',184,258,120,24,0,'Weitere fünf Kettlebells am Boden. Beide Gruppen zusammen wiegen 484 kg.']]

type Device=Item&{assembled?:boolean}
function stock(n=0):Device[]{
 const arr:Device[]=data.map(([name,x,z,w,d,r,info])=>({name,x,z,w,d,r,info,off:n===2}))
 if(n===1){arr[3].off=true;Object.assign(arr[4],{x:142,z:138,w:61,d:244,assembled:true});arr[8].x=38;arr[8].z=262;Object.assign(arr[9],{x:247,z:246,w:72,d:48})}
 return arr
}
function asFurniture(o:Device,i:number):Furn{
 return {...makeItem(34,713+o.x*px,141+o.z*px),name:o.name,gym:i,w:o.w,d:o.d,r:o.r,h:[195,45,140,130,o.assembled?103:148,33,185,66,56,33][i],color:'#396c69',off:o.off,assembled:o.assembled===true}
}
function gymArray(list:Furn[]):Device[]{
 return stock().map((d,i)=>{
  const a=list.find(a=>a.gym===i)
  return a?{...d,x:(a.x-713)/px,z:(a.z-141)/px,r:a.r,off:a.off,w:a.w,d:a.d,assembled:a.assembled}:{...d,off:true}
 })
}
function snapItem(a:Furn,list:Furn[],step:number){
 const [x,z,w,d]=footprint(a)
 const near=(l:number,s:number,lo:number,span:number,axis:number)=>{
  let best=7*px,delta=0
  function consider(n:number){if(Math.abs(n)<best){best=Math.abs(n);delta=n}}
  for(const p of [...walls,...list.filter(b=>b!==a&&!b.off&&b.k!==32).map(footprint)]){
   if(lo+span<p[1-axis]||lo>p[1-axis]+p[3-axis])continue
   consider(p[axis]+p[axis+2]-l);consider(p[axis]-l-s)
  }
  return delta
 }
 a.x+=near(x,w,z,d,0);a.z+=near(z,d,x,w,1)
}
