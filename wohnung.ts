// Derived bounds keep camera, placement, dimensions and walking on one scale.
const leftEdge=Math.min(...walls.map(p=>p[0])), topEdge=Math.min(...walls.map(p=>p[1]))
const rightEdge=Math.max(...walls.map(p=>p[0]+p[2])), bottomEdge=Math.max(...walls.map(p=>p[1]+p[3]))
const outside=zones.find(z=>z.outdoor)?.outdoor
const planBounds=walls.concat(zones.flatMap(r=>r.outdoor?[r.outdoor.bounds]:r.parts))
const viewLeft=Math.min(...planBounds.map(p=>p[0])),viewTop=Math.min(...planBounds.map(p=>p[1]))
const viewRight=Math.max(...planBounds.map(p=>p[0]+p[2])),viewBottom=Math.max(...planBounds.map(p=>p[1]+p[3]))
// Retain the old indoor coordinate origin for saved furniture positions.
const sceneW=(viewRight-leftEdge)/px,sceneD=(viewBottom-topEdge)/px
const automaticNorth=outside?4:0
function northDegrees(index:number){return index===4?outside?.north??0:index*90}
function zoneBounds(r:Zone){return r.outdoor?[r.outdoor.bounds]:r.parts}
function zoneAt(x:number,z:number){return zones.findIndex(r=>inside(x,z,r.parts))}
function metric(n:number){return (n/px/100).toFixed(2).replace('.',',')}
function deckInfo(o:Terrace){
 const [,,width,depth]=o.deck[0]
 return 'Deck ca. '+metric(width)+' × '+metric(depth)+' m, dazu der Rücksprung an der Tür. Schotter und Bepflanzung zählen nicht zur Stellfläche.'
}
function railBounds(t:Terrace):Region[]{
 return t.rail.slice(1).map(([x,z],i)=>{
  const [u,v]=t.rail[i]
  return [Math.min(u,x)-2,Math.min(v,z)-2,Math.abs(x-u)+4,Math.abs(z-v)+4]
 })
}
const W=(rightEdge-leftEdge)/px, D=(bottomEdge-topEdge)/px
const gymZone=zones.findIndex(r=>r.finish==='gym')
const [gymX,gymZ,gymWidth,gymDepth]=zones[gymZone]?.parts[0]??[0,0,0,0]
const gymSize={W:gymWidth/px,D:gymDepth/px,H}
const gymFocus=(n:number)=>gymZone>=0&&n===gymZone
const doorAreas:Region[]=doors.map(([x,z,b,d,u,v])=>[x+Math.min(0,b,u),z+Math.min(0,d,v),Math.abs(b+u),Math.abs(d+v)])
const passages:Region[]=doors.map(([p,q,w,h])=>[Math.min(p,p+w)-12,Math.min(q,q+h)-17,Math.abs(w)+24,Math.abs(h)+34])
const interior=zones.find(r=>r.interior)?.interior
const heating=interior?.radiators??[]
// The hall and gym share a thin strip under the original door saddle.
function sharedGymSill(r:Region){
 return gymZone>=0&&zones[gymZone].parts.some(p=>overlap(p,r,0))
}
const barriers=walls.concat(windows2,outside?railBounds(outside):[])
// Looking from the bathroom door towards the window, +Z is the right side.
// The front has no threshold. The right hinge is offset for the inside pull.
function showerLayout(room:Zone,shower:Shower){
 const [u,z,length,span]=room.parts[0]
 const {depth,door,height}=shower,width=span/px,x=u+length-depth*px
 const hinge=width-5,split=hinge-door,front=1.5
 const area:Region=[x,z,depth*px,span]
 const glass:Region[]=[
  [x+(front-.5)*px,z,px,split*px],
  [x+front*px,z+(hinge-.5)*px,door*px,px],
  [x,z+hinge*px,3*px,span-hinge*px]
 ]
 return {area,glass,x,z,width,depth,door,height,front,split,hinge,drain:depth-8,head:depth*.52}
}
type ShowerLayout=ReturnType<typeof showerLayout>
const showers=zones.flatMap(r=>r.shower?[showerLayout(r,r.shower)]:[])
const wetAreas=showers.map(s=>s.area)
const placementBarriers=barriers.concat(wetAreas,heating)
const walkBarriers=barriers.concat(heating,showers.flatMap(s=>s.glass))
// Find a standing spot near the focus without spawning in a wall or a cabinet.
// Prefer the targeted room, also when the focus is on the gravel or a wall.
function walkFromPlan(x:number,z:number,room:number,list:Furn[]){
 let distance=Infinity,target=room
 if(room<0)zones.forEach(({parts},i)=>{
  for(const [u,b,w,h] of parts){
   const d=Math.hypot(Math.max(u-x,0,x-u-w),Math.max(b-z,0,z-b-h))
   if(d<distance){distance=d;target=i}
  }
 })
 const region=zones[target]
 const obstacles=walkBarriers.concat(list.filter(a=>!a.off&&!isRug(a)).flatMap(furnitureAreas))
 const clear=(u:number,b:number,pad:number)=>inside(u,b,region.parts)&&
  !obstacles.some(p=>overlap([u-pad,b-pad,2*pad,2*pad],p,0))
 const [,,heading]=region.start
 if(clear(x,z,5))return {room:target,start:[x,z,heading] as Start}
 // Search a 10 cm grid in this room once on entry, never in the render loop.
 for(const pad of [18*px,5]){
  let best=Infinity,start:Start|undefined
  for(const [l,t,w,h] of region.parts){
   for(let b=t+5;b<t+h;b+=10*px)for(let u=l+5;u<l+w;u+=10*px){
    const d=(u-x)**2+(b-z)**2
    if(d<best&&clear(u,b,pad)){
     best=d;start=[u,b,Math.atan2(u-x,b-z)]
    }
   }
  }
  if(start)return {room:target,start}
 }
 return {room:target,start:region.start}
}
function showerInfo(room:Zone){
 if(!room.shower)return ''
 const {width,depth}=showerLayout(room,room.shower)
 return 'Bodengleiche Dusche am Fenster · ca. '+Math.round(width)+' × '+depth+' cm (geschätzt). Vom Eingang aus ist links das feste Glasfeld und rechts die Glastür. Die Dusche bleibt beim Leerräumen erhalten.'
}
function covers(parts:Region[],[x,z,w,d]:Region){
 // Test a union of rectangles, including notches between the four corners.
 const cut=[x,x+w]
 for(const [u,,width] of parts)for(const e of [u,u+width])if(e>x&&e<x+w)cut.push(e)
 cut.sort((a,b)=>a-b)
 return cut.slice(1).every((hi,j)=>{
  const lo=cut[j]
  if(hi===lo)return true
  let end=z
  for(const [,v,,height] of parts.filter(([u,,width])=>u<=lo&&u+width>=hi).sort((a,b)=>a[1]-b[1])){
   if(v>end+.05)break
   end=Math.max(end,v+height)
  }
  return end>=z+d-.05
 })
}
const roomParts=zones.flatMap(zone=>zone.parts)
function withinPlan([x,z,w,d]:Region){
 const pad=Math.min(.75,w/4,d/4)
 return covers(roomParts,[x+pad,z+pad,w-2*pad,d-2*pad])
}
type ModelKind='besta'|'portable'|'print'|'kitchen'|'ande'|'melva'|'trayTable'|'sofa'|'pad'|'table'|'tv'|'cab'|'shelf'|'chair'|'bed'|'sink'|'wc'|'shower'|'tub'|'washer'|'fridge'|'hob'|'rug'|'plant'|'lamp'|'patioTable'|'patioChair'
type Spec=[name:string,kind:ModelKind,width:number,depth:number,height:number,color:string]
const maxItems=500
const catalog:Spec[]=[
 ['Sofa','sofa',220,90,84,'#79a69d'],['Ottomane','pad',90,110,44,'#79a69d'],['Sessel','sofa',85,85,89,'#cd9272'],['Couchtisch','table',110,65,43,'#c79c70'],['TV-Board','tv',180,45,52,'#ba9166'],['Sideboard','cab',140,45,85,'#d9b688'],['Regal','shelf',90,35,180,'#c99c71'],['Esstisch','table',160,90,76,'#cda373'],['Stuhl','chair',46,50,86,'#75a59a'],
 ['Einzelbett','bed',90,200,65,'#8faabc'],['Doppelbett','bed',180,200,85,'#90a8bd'],['Kleiderschrank','cab',180,60,220,'#c3aea0'],['Nachttisch','cab',45,42,50,'#c29b79'],['Kommode','cab',100,48,90,'#cea87e'],['Schreibtisch','table',140,70,75,'#bf9d72'],['Bürostuhl','chair',64,64,108,'#779194'],['Spielzeugkiste','pad',80,40,45,'#d9a669'],
 ['Garderobe','cab',90,45,190,'#b49a7e'],['Schuhschrank','cab',90,33,96,'#ceaa82'],['Sitzbank','pad',100,40,45,'#839c88'],
 ['Waschtisch','sink',90,45,85,'#b8ced2'],['Badschrank','cab',55,38,172,'#a1bec4'],['WC','wc',40,65,46,'#c2d6dc'],['Dusche','shower',90,90,10,'#aed1d8'],['Badewanne','tub',170,75,60,'#a8cbd3'],['Waschmaschine','washer',60,60,85,'#afc2c7'],
 ['Kühlschrank','fridge',65,70,190,'#afbdc0'],['Küchenzeile','cab',180,60,91,'#b8aa96'],['Spüle','sink',80,60,91,'#a0b7bc'],['Herd','hob',60,60,91,'#67767a'],['Geschirrspüler','washer',60,60,85,'#b1bfc1'],['Kücheninsel','cab',140,80,92,'#bf9367'],
 ['Teppich','rug',200,140,2,'#d4ab93'],['Pflanze','plant',42,42,98,'#67997c'],['Freies Möbel','cab',80,50,80,'#b1a3b7'],['Stehlampe','lamp',38,38,155,'#e1b45c'],['Hocker','pad',42,42,45,'#be997d'],['Wickeltisch','cab',95,77,97,'#bcac97'],
 ['Terrassentisch','patioTable',180,90,75,'#bf936b'],['Gartenstuhl','patioChair',54,57,84,'#556865'],
 ['Kibek Bodensee · Wollteppich Hellbeige','rug',200,250,1,'#eee2cf'],
 ['Homary · Runder Couchtisch Natur','trayTable',60,60,40,'#cb955e'],
 ['Westwing Melva · 3-Sitzer · Webstoff Off-White','melva',238,101,75,'#eee6d9'],
 ['noo.ma Ande · Frosty Blue','ande',40,40.8,57,'#8298b8'],
 ['Kühl-Gefrierkombination · Edelstahl','kitchen',60,68,198,'#bdbbb8'],
 ['Auszüge · Mikrowelle und Oberschrank','kitchen',45,60,231,'#eee3d1'],
 ['Backofen · Kochfeld und Abzug','kitchen',60,60,246,'#eee3d1'],
 ['Geschirrspüler · Glasoberschrank','kitchen',55,60,231,'#eee3d1'],
 ['Spüle · Armatur und Glasoberschrank','kitchen',62,60,231,'#eee3d1'],
 ['Fensterzeile · Ecke und Unterschränke','kitchen',185,60,231,'#eee3d1'],
 ['IKEA BESTÅ · Selsviken Hochglanzweiß','besta',180,42,38,'#ded0ba'],
 ['&Tradition SETAGO JH27 · Cognac, Weiß, Blau','portable',18,18,22,'#ac5934'],
 ['MADO Nine Moods · 50 × 70 cm','print',50,2,70,'#bd8b59'],
 ['IKEA VARMBLIXT · Glas Orange','portable',30,30,11,'#eb792b'],
 ['Zara Home · Steingut und Leinen · Off-White','portable',24,24,27,'#e5daca']
]
type Furn={lit?:boolean,mount?:number,trayOpen?:boolean,seed?:string,gym?:number,assembled?:boolean,price?:number,product?:string,name:string,k:number,x:number,z:number,w:number,d:number,h:number,r:number,color:string,off:boolean}
// Manufacturer dimensions and height on 30.12.2026.
// Yarn colours and the scale of the woven loops are visual approximations.
const bodensee=40
// Homary DE 12774. Dimensioned drawing and specs: Ø600 × 400 mm including
// the pin (listing headline rounds to 61 cm). Checked on 30.12.2026.
const homary=41,homaryId='living-homary-12774'
// Westwing Collection DEQ23WES84556-200415, Webstoff Off White, 31.12.2026.
const melva=42,melvaId='living-westwing-200415'
// noo.ma FUR1087, 31.12.2026. Drawing 400 × 408 × 570 mm, FAQ Ø25 mm.
const ande=43,andeId='living-nooma-fur1087'
// Manufacturer dimensions and selected variants.
// Poster SKU is the selected simple parameter, not the advertising campaign.
// Its frame depth and elevation are assumptions. No product images are stored.
const besta=50,setago=51,nineMoods=52,varmblixt=53,stoneware=54
const livingProducts:Record<number,{product:string}>={
 50:{product:'https://www.ikea.com/de/de/p/besta-tv-bank-mit-tueren-eicheneff-wlas-selsviken-hochglanz-weiss-s59330715/'},
 51:{product:'https://www.breuninger.com/de/marken/andtradition/tischleuchte-setago-jh27/1001659416/p/?variant=7f55fb30d1594cd88fce70692fd79718'},
 52:{product:'https://www.westwing.de/poster-nine-moods-163013.html?simple=DEQ24MAD48206-210308'},
 53:{product:'https://www.ikea.com/de/de/p/varmblixt-tisch-wandleuchte-led-orange-glas-rund-80499199/'},
 54:{product:'https://www.zarahome.com/de/kleine-steinguttischlampe-l46152047'}
}
const portable=(a:Furn)=>catalog[a.k][1]==='portable'
function onTop(a:Furn,b:Furn){
 if(!portable(a)||b.off||![3,7,13,31,ande,besta,homary].includes(b.k))return false
 if(b.k===homary&&b.trayOpen)return false
 if(b.k===ande||b.k===homary){
  const radius=(Math.min(b.w,b.d)-(b.k===homary?2:0)-Math.max(a.w,a.d))/2
  return Math.hypot(a.x-b.x,a.z-b.z)<=px*radius
 }
 return covers([footprint(b)],footprint(a))
}
function lightHeight(a:Furn,list:Furn[],rugs:Furn[]){
 const base=list.find(b=>onTop(a,b))
 if(!base)return supportHeight(a,rugs)
 return supportHeight(base,rugs)+base.h*(base.k===ande?55/57:base.k===homary?.833:1)
}
function separated(a:Furn,b:Furn){
 if(a.k===nineMoods&&b.k!==nineMoods)return b.h<=(a.mount??112)
 if(b.k===nineMoods&&a.k!==nineMoods)return a.h<=(b.mount??112)
 return onTop(a,b)||onTop(b,a)
}
function carryLamps(old:Furn,next:Furn,list:Furn[]){
 const t=(next.r-old.r)*Math.PI/2,c=Math.cos(t),s=Math.sin(t)
 for(const lamp of list)if(!lamp.off&&onTop(lamp,old)){
  const x=lamp.x-old.x,z=lamp.z-old.z
  lamp.x=next.x+c*x-s*z;lamp.z=next.z+s*x+c*z
  lamp.r=(lamp.r+next.r-old.r+4)%4
 }
}
const trayPivot=.44
// The pivot and opening angle are estimated from the open and closed views.
// The frame remains stationary. Offsets are fractions of the local diameter.
function trayOffset(a:Furn){
 const turn=a.trayOpen?Math.PI/3:0
 return {x:trayPivot*(1-Math.cos(turn)),z:trayPivot*Math.sin(turn),turn}
}
function furnitureAreas(a:Furn):Region[]{
 const base=footprint(a)
 if(a.k!==homary||!a.trayOpen)return [base]
 const {x,z}=trayOffset(a),angle=a.r*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
 return [base,[base[0]+px*(x*a.w*c-z*a.d*s),base[1]+px*(z*a.d*c+x*a.w*s),base[2],base[3]]]
}
function supportHeight(a:Furn,rugs:Furn[]){
 const base=footprint(a)
 return rugs.reduce((h,r)=>covers([footprint(r)],base)?Math.max(h,r.h):h,0)
}
const isRug=(a:Furn)=>catalog[a.k][1]==='rug'
function makeItem(k:number,x:number,z:number):Furn{
 const [name,,w,d,h,color]=catalog[k]
 const info=k===bodensee?{product:'https://www.kibek.de/p/2127760017/bodensee'}:
  k===homary?{product:'https://de.homary.com/lditem/modern-round-wood-rotating-tray-coffee-table-with-storage-metal-legs-in-natural-12774.html'}:
  k===melva?{product:'https://www.westwing.de/sofa-melva-3-sitzer-156176.html'}:
  k===ande?{product:'https://noo.ma/de/products/ande-side-table-frosty-blue'}:livingProducts[k]??{}
 return {k,name,x,z,w,d,h,color,r:0,off:false,...info,...(k===nineMoods?{mount:112}:{}),...(catalog[k][1]==='portable'?{lit:true}:{})}
}
function footprint(a:Furn):Region{
 const w=(a.r%2?a.d:a.w)*px,d=(a.r%2?a.w:a.d)*px
 return [a.x-w/2,a.z-d/2,w,d]
}
function inside(x:number,z:number,parts:Region[]){return parts.some(([u,v,w,d])=>x>=u&&x<=u+w&&z>=v&&z<=v+d)}
function whichRoom(a:Furn){return zoneAt(a.x,a.z)}
function overlap(a:Region,b:Region,pad=.7){return a[0]+pad<b[0]+b[2]&&b[0]+pad<a[0]+a[2]&&a[1]+pad<b[1]+b[3]&&b[1]+pad<a[1]+a[3]}
function validItems(items:Furn[]){
 return Array.isArray(items)&&items.length<=maxItems&&items.every(a=>a&&Number.isInteger(a.k)&&catalog[a.k]&&typeof a.name==='string'&&a.name.length<=60&&(a.lit===undefined||typeof a.lit==='boolean')&&(a.mount===undefined||Number.isFinite(a.mount)&&a.mount>=0&&a.mount<=H)&&(a.trayOpen===undefined||typeof a.trayOpen==='boolean')&&typeof a.off==='boolean'&&typeof a.color==='string'&&(a.seed===undefined||typeof a.seed==='string'&&a.seed.length<=80)&&/^#[a-f0-9]{6}$/i.test(a.color)&&[0,1,2,3].includes(a.r)&&[a.w,a.d,a.h].every(n=>Number.isFinite(n)&&n>0&&n<=1200)&&[a.x,a.z].every(n=>Number.isFinite(n)&&Math.abs(n)<5000))
}

const data:[string,number,number,number,number,number,string][]=[
['Power Rack',298,162,119,117,1,'ATX PRX-510-XS · 195 cm hoch. Die goldene 220-cm-Stange dreht sich mit dem Rack.'],
['Bank',276,162,64,130,1,'ATX MBX-610 · flach dargestellt.'],
['Echo Bike',43,76,75,140,0,'Rogue Echo V3 als Annahme.'],
['Zwift Ride',119,75,62,136,0,'KICKR CORE · geschätztes Außenmaß.'],
['RowErg',184,50,64,84,0,'PM5 · Standardbeine angenommen.'],
['14 KB',204,298,168,48,0,'Zwei Reihen am Boden · 3 Competition und 11 weitere Kugeln. Je 24 × 24 cm angenommen.'],
['Yaheetech',38,198,94,70,1,'94 × 33 × 30 cm, 7,7 kg. Mit Hex Bar und HQ Germany SZ-Stange vorläufig 70 cm tief. Fester Standort. Max. 136 kg angegeben, höhere Standlast unbestätigt.'],
['Hop-Sport',260,27,84,46,0,'HS-1008A · 46 cm Tiefe × 84 cm Breite × 66 cm Höhe. Unbeladen.'],
['Brandson',118,167,60,27,0,'Bodenventilator · 60 × 27 × 56 cm.'],
['5 KB',184,258,120,24,0,'Weitere fünf Kettlebells am Boden. Beide Gruppen zusammen wiegen 484 kg.']]

type Device=Item&{assembled?:boolean}
function stock(n=0):Device[]{
 const arr:Device[]=data.map(([name,x,z,w,d,r,info])=>({name,x,z,w,d,r,info,off:n===2}))
 if(n===1){arr[3].off=true;Object.assign(arr[4],{x:142,z:137,w:61,d:244,assembled:true});arr[8].x=38;arr[8].z=262;Object.assign(arr[9],{x:247,z:246,w:72,d:48})}
 return arr
}
function asFurniture(o:Device,i:number):Furn{
 return {...makeItem(34,gymX+o.x*px,gymZ+o.z*px),name:o.name,gym:i,w:o.w,d:o.d,r:o.r,h:[195,45,140,130,o.assembled?103:148,33,185,66,56,33][i],color:'#396c69',off:o.off,assembled:o.assembled===true}
}
function gymArray(list:Furn[]):Device[]{
 return stock().map((d,i)=>{
  const a=list.find(a=>a.gym===i)
  return a?{...d,x:(a.x-gymX)/px,z:(a.z-gymZ)/px,r:a.r,off:a.off,w:a.w,d:a.d,assembled:a.assembled}:{...d,off:true}
 })
}
function snapItem(a:Furn,list:Furn[]){
 const candidates=placementBarriers.concat(list.filter(b=>b!==a&&!b.off&&!isRug(b)&&!isRug(a)&&!separated(a,b)).flatMap(furnitureAreas))
 const [x,z,w,d]=footprint(a)
 const near=(l:number,s:number,lo:number,span:number,axis:number)=>{
  let best=7*px,delta=0
  function consider(n:number){if(Math.abs(n)<best){best=Math.abs(n);delta=n}}
  for(const p of candidates){
   if(lo+span<p[1-axis]||lo>p[1-axis]+p[3-axis])continue
   consider(p[axis]+p[axis+2]-l);consider(p[axis]-l-s)
  }
  return delta
 }
 a.x+=near(x,w,z,d,0);a.z+=near(z,d,x,w,1)
}

// Historic shop amounts are migration data only. Preserve custom amounts.
const oldPrices:Record<number,number>={40:899,41:329.99,42:1749,43:155,50:220,51:134.99,52:52.99,53:39.99,54:59.99}
function withoutShopPrice(a:Furn):Furn{
 if(a.price==null||a.price!==oldPrices[a.k])return a
 const copy={...a}
 delete copy.price
 return copy
}
// Match by original slot or permanent deck ID, never by name or type alone.
function exampleMatcher(){
 const slots=furnished()
 slots[0]={...makeItem(0,197.5,324),r:3,w:333,d:78}
 slots[3]={...makeItem(3,309,335),w:116,d:67,r:1}
 const terrace=new Map(oldDeck.map(a=>[a.id,{...makeItem(a.k,a.x,a.z),r:a.r}]))
 return (a:Furn,i:number)=>{
  if(a.gym!==undefined||a.price!=null||a.product)return false
  const ref=a.seed?terrace.get(a.seed):slots[i]
  return !!ref&&a.k===ref.k&&a.name===ref.name&&a.color===ref.color&&
   a.x===ref.x&&a.z===ref.z&&a.r===ref.r&&a.w===ref.w&&a.d===ref.d&&a.h===ref.h
 }
}
function archiveExamples(list:Furn[]){
 const matches=exampleMatcher()
 return list.map((a,i)=>!a.off&&!gymFocus(whichRoom(a))&&matches(a,i)?{...a,off:true}:a)
}
function seedFurniture(items:Furn[],archive=false){
 const ids=new Set(items.map(a=>a.seed))
 for(const {id,k,x,z,r} of additions)if(!ids.has(id)&&items.length<maxItems){
  const next:Furn={...makeItem(k,x,z),r,seed:id}
  if(livingProducts[k]){
   if(archive){items=archiveExamples(items);archive=false}
   if(portable(next)){
    const host=(key:number)=>items.find(a=>!a.off&&a.k===key&&whichRoom(a)===0)
    const base=(k===setago&&host(ande))||host(besta)
    if(base){
     const x=k===setago?0:(k===varmblixt?1:-1)*base.w*px/3,t=base.r*Math.PI/2
     next.x=base.x+Math.cos(t)*x;next.z=base.z+Math.sin(t)*x
     next.r=base.k===ande?(base.r+3)%4:base.r
     next.off=!onTop(next,base)
    }else next.off=true
   }
   const area=footprint(next)
   next.off=next.off||!withinPlan(area)||placementBarriers.concat(doorAreas).some(r=>overlap(area,r))||
    items.some(a=>!a.off&&!isRug(a)&&!separated(next,a)&&furnitureAreas(a).some(p=>overlap(area,p)))
  }
  if(id.startsWith('kitchen-')){
   const area=footprint(next)
   // Older versions may still have the original generic kitchen in place.
   // Preserve edited pieces, then fit each new module independently.
   const slots=furnished()
   for(let i=26;i<=30;i++){
    const a=items[i],ref=slots[i]
    if(a&&!a.off&&!a.seed&&a.gym===undefined&&a.price==null&&!a.product&&
       a.k===ref.k&&a.x===ref.x&&a.z===ref.z&&a.w===ref.w&&a.d===ref.d&&
       a.r===ref.r&&a.h===ref.h&&a.name===ref.name&&a.color===ref.color)items[i]={...a,off:true}
   }
   next.off=items.some(a=>!a.off&&!isRug(a)&&furnitureAreas(a).some(p=>overlap(area,p)))
  }
  if(id===andeId){
   const area=footprint(next)
   // Respect cleared rooms, custom furniture and open trays.
   next.off=!items.some(a=>!a.off&&whichRoom(a)===0)||
    items.some(a=>!a.off&&!isRug(a)&&!onTop(a,next)&&furnitureAreas(a).some(p=>overlap(area,p)))||
    placementBarriers.concat(doorAreas).some(p=>overlap(area,p))
  }
  if(id===melvaId){
   const [old,pad]=items
   // Only retire the original two pieces when the replacement actually fits.
   const example=(a:Furn,k:number,X:number,Z:number,w:number,d:number,r:number,name:string)=>
    a&&a.k===k&&!a.off&&!a.seed&&a.gym===undefined&&a.x===X&&a.z===Z&&a.w===w&&a.d===d&&
    a.h===catalog[k][4]&&a.color===catalog[k][5]&&a.r===r&&a.name===name&&a.price==null&&!a.product
   const swap=example(old,0,197.5,324,333,78,3,'Sofa')
   const retire=swap&&example(pad,1,250,246.5,48,107,0,'Sofaverlängerung')
   const area=footprint(next)
   next.off=!!(old?.k===0&&old.off)||items.some(a=>!a.off&&!isRug(a)&&
    !(swap&&a===old)&&!(retire&&a===pad)&&furnitureAreas(a).some(p=>overlap(area,p)))
   if(swap&&!next.off){
    items[0]=next
    if(retire)items[1]={...pad,off:true}
    ids.add(id);continue
   }
  }
  if(id===homaryId){
   const rug=items.find(a=>a.seed==='living-kibek-2127760017'&&a.k===bodensee)
   // Replace only the untouched example in its original slot. Keep edits,
   // archived items and later type changes intact.
   const old=items[3]
   const example=old&&old.k===3&&!old.seed&&!old.off&&old.x===309&&old.z===335&&old.r===1&&
    old.w===116&&old.d===67&&old.h===43&&old.name==='Couchtisch'&&old.color==='#c79c70'&&
    old.price==null&&!old.product
   if(rug&&!rug.off&&whichRoom(rug)===0){
    const others=items.filter(a=>!a.off&&!isRug(a)&&(!example||a!==old)).flatMap(furnitureAreas)
    // Prefer the centre, then the nearest clear 5 cm grid point on a moved rug.
    let best=Infinity
    for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
     const cost=i*i+j*j
     if(cost>=best)continue
     const u=rug.x+i*5*px,v=rug.z+j*5*px
     const area=footprint({...next,x:u,z:v})
     if(!covers([footprint(rug)],area)||!covers(zones[0].parts,area)||
        others.some(p=>overlap(area,p))||placementBarriers.some(p=>overlap(area,p))||
        doorAreas.some(p=>overlap(area,p)))continue
     next.x=u;next.z=v;best=cost
    }
    if(!Number.isFinite(best))next.off=true
   }else next.off=true
   if(example&&!next.off){items[3]=next;ids.add(id);continue}
  }
  items.push(next)
  ids.add(id)
 }
 return archive?archiveExamples(items):items
}
