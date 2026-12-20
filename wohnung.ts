// Coordinates follow the supplied drawing. Furniture dimensions are in centimetres.
const px=.825
type Region=[number,number,number,number]
type Zone={name:string,area:string,parts:Region[],label:[number,number],color:string}
const zones:Zone[]=[
 {name:'Wohn- & Esszimmer',area:'32,50',parts:[[165,171,333,360],[198,531,300,50],[176,581,322,276]],label:[350,498],color:'#f4ead8'},
 {name:'Kinderzimmer',area:'12,26',parts:[[713,141,300,268],[713,409,94,41]],label:[850,254],color:'#e4eee6'},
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
type Furn={name:string,k:number,x:number,z:number,w:number,d:number,h:number,r:number,color:string,off:boolean}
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

function apartmentGraph(items:Furn[],high:boolean):Shape[]{
 const shapes:Shape[]=[]
 let device=-1
 function block(x:number,z:number,y:number,w:number,d:number,h:number,color:number,angle=0,axis=-1){
  shapes.push({device,x:(x-144)/px/100,z:(z-121)/px/100,y:y/100,w:w/100,d:d/100,h:h/100,roll:0,tilt:0,axis,angle,surface:{color,roughness:.72,metalness:.06}})
 }
 for(const zone of zones)for(const [x,z,w,d] of zone.parts)block(x+w/2,z+d/2,-3,w/px,d/px,6,parseInt(zone.color.slice(1),16))
 const H=high?290:44
 for(const [x,z,w,d] of walls)block(x+w/2,z+d/2,H/2,w/px,d/px,H,0xe2dbcf)
 for(const [x,z,w,d] of windows2){
  const Y=high?90:26
  block(x+w/2,z+d/2,Y/2,w/px,d/px,Y,0xaabdc1)
  block(x+w/2,z+d/2,Y,w/px+4,d/px+4,3,0xf5f2ea)
  if(high)block(x+w/2,z+d/2,179,w/px,d/px,175,0xc0eaff)
 }
 items.forEach((a,i)=>{
  if(a.off)return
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
   b(0,h*.26,0,w,h*.52,d);b(0,h*.73,-d*.38,w,h*.54,d*.24)
   for(const q of [-1,1])b(q*w*.445,h*.61,0,w*.11,h*.24,d)
  }else if(kind==='table'||kind==='chair'){
   const H=kind==='chair'?h*.53:h
   b(0,H*.94,0,w,H*.12,d)
   for(const q of [-1,1])for(const p of [-1,1])b(q*w*.42,H*.45,p*d*.42,Math.min(w*.1,6),H*.9,Math.min(d*.1,6),wood)
   if(kind==='chair')b(0,h*.75,-d*.45,w,h*.5,d*.1)
  }else if(kind==='lamp'||kind==='plant'){
   const diameter=Math.min(w,d)
   b(0,h*.15,0,diameter*.7,h*.3,diameter*.7,wood,2)
   b(0,h*.54,0,4,h*.58,4,trim)
   b(0,h*.79,0,diameter,h*.42,diameter,col,2)
  }else{
   b(0,h/2,0,w,h,d)
   if(kind==='tv'){b(0,h+w*.22,0,w*.8,w*.44,4,trim);b(0,h+w*.22,2.1,w*.75,w*.4,1,0x263645)}
   if(kind==='sink'||kind==='wc')b(0,h,0,w*.73,2,d*.68,white)
   if(kind==='hob')for(const q of [-1,1])for(const p of [-1,1])b(q*w*.23,h,p*d*.23,Math.min(w,d)*.36,2,Math.min(w,d)*.36,trim,2)
   if(kind==='shelf')for(let q=1;q<=4;q++)b(0,h*q/5,d*.5,w*.94,h*.16,1,wood)
   if(kind==='cab'||kind==='fridge')for(const p of [-1,1])b(p*w*.06,h*.65,d*.51,2,h*.14,2,trim)
   if(kind==='washer')b(0,h*.46,d*.5,w*.65,3,w*.65,trim,1)
  }
 })
 return shapes
}
