// Keep edited fields and the permanent slot when loading the earlier finish.
function updateBestaFinish(a:Furn):Furn{
 if(a.k!==besta)return a
 const copy={...a}
 if(a.h===38&&(a.name==='IKEA BESTÅ · Selsviken Hochglanzweiß'||a.product?.endsWith('-s59330715/')))copy.h=catalog[besta][4]
 if(a.name==='IKEA BESTÅ · Selsviken Hochglanzweiß')copy.name=catalog[besta][0]
 if(a.color.toLowerCase()==='#ded0ba')copy.color=catalog[besta][5]
 if(a.product==='https://www.ikea.com/de/de/p/besta-tv-bank-mit-tueren-eicheneff-wlas-selsviken-hochglanz-weiss-s59330715/')copy.product=models[besta].product
 return copy
}
function validItems(items:Furn[]){
 return Array.isArray(items)&&items.length<=maxItems&&items.every(a=>a&&Number.isInteger(a.k)&&catalog[a.k]&&typeof a.name==='string'&&a.name.length<=60&&(a.lit===undefined||typeof a.lit==='boolean')&&(a.mount===undefined||Number.isFinite(a.mount)&&a.mount>=0&&a.mount<=H)&&(a.trayOpen===undefined||typeof a.trayOpen==='boolean')&&typeof a.off==='boolean'&&typeof a.color==='string'&&(a.seed===undefined||typeof a.seed==='string'&&a.seed.length<=80)&&/^#[a-f0-9]{6}$/i.test(a.color)&&[0,1,2,3].includes(a.r)&&[a.w,a.d,a.h].every(n=>Number.isFinite(n)&&n>0&&n<=1200)&&[a.x,a.z].every(n=>Number.isFinite(n)&&Math.abs(n)<5000))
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
  if(k===melvaStool){
   const area=footprint(next)
   next.off=!items.some(a=>!a.off&&a.k===melva&&whichRoom(a)===0)||
    !withinPlan(area)||placementBarriers.concat(doorAreas).some(p=>overlap(area,p))||
    items.some(a=>!a.off&&!isRug(a)&&!separated(next,a)&&furnitureAreas(a).some(p=>overlap(area,p)))
  }
  if([besta,setago,nineMoods,varmblixt,stoneware].includes(k)){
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
