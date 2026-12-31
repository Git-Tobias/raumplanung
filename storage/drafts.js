// Keep the historic slots for Wohnung 08. Different addresses have separate drafts.
const legacyPlan=planId==='wohnung08'
const scope=legacyPlan?'':planId+'.'
let variant=0,mark=[],measuring=false
const slotKey=(id=variant)=>scope+'apartment7.'+profile+'.'+id
const versionsKey=()=>scope+'versions7.'+profile
const lastKey=()=>scope+'last7.'+profile
const versions=()=>{
 const list=read(versionsKey(),null)
 return Array.isArray(list)&&list.length&&list.every(v=>Number.isSafeInteger(v?.id)&&typeof v.name==='string')?list:[{name:'Grundentwurf',id:0}]
}
const variantName=()=>versions().find(o=>o.id===variant)?.name||'Grundentwurf'
function storeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
// A negative slot skips both legacy browser backups and gym profiles.
function standardPlan(){return initialPlan(-1)}
function initialPlan(i,old){
 const backup=old||(legacyPlan&&i>=0?read('flat.v1.'+i,null):null)
 const list=validItems(backup)&&backup.every(a=>a.gym===undefined&&validExtra(a))?backup:legacyPlan?furnished().filter(a=>a.seed):furnished()
 if(backup)for(const a of list)if(gymFocus(whichRoom(a)))a.off=true
 const p=legacyPlan&&i>=0&&read(prefix+i,i===0?read('tobiGym02',null):null)
 let gym=stock()
 if(Array.isArray(p?.[0])&&p[0].length===data.length&&p[0].every((o,j)=>o&&o.name===data[j][0]&&typeof o.off==='boolean'&&[o.x,o.z,o.w,o.d].every(Number.isFinite)&&o.w>0&&o.d>0&&o.w<=1200&&o.d<=1200&&[0,1,2,3].includes(o.r))){
  gym=p[0];gym[4].assembled=gym[4].assembled??(p[4]===1)
 }
 return draft({planId,items:gymZone<0?list:list.concat(gym.map(asFurniture)),light:[automaticNorth,13,0]})
}
function validExtra(o){
 return (o.toBuy===undefined||typeof o.toBuy==='boolean')&&
 (o.price==null||Number.isFinite(o.price)&&o.price>=0&&o.price<=1e8)&&
 (o.product==null||typeof o.product==='string'&&o.product.length<=500&&(!o.product||/^https?:\/\//i.test(o.product)))&&
 (o.gym===undefined||Number.isInteger(o.gym)&&o.gym>=0&&o.gym<data.length&&typeof o.assembled==='boolean')
}
function checkPlan(q){
 if(!q||!(q.planId===planId||legacyPlan&&q.planId===undefined)||!validItems(q.items)||!q.items.every(validExtra))return false
 if(gymZone<0?q.items.some(o=>o.gym!==undefined):!data.every((_,j)=>q.items.filter(o=>o.gym===j).length===1))return false
 if(!Array.isArray(q.light)||q.light.length!==3||!q.light.every(Number.isFinite)||![0,1,2,3,automaticNorth].includes(q.light[0])||![0,1,2,3].includes(q.light[2])||q.light[1]<6||q.light[1]>20)return false
 return true
}
// A snapshot never supplies building geometry. Normalise all inputs before comparison.
function draft(q){
 const light=q.light.slice()
 if(!q.orientationVersion&&light[0]===0)light[0]=automaticNorth
 // Use the original indices through all older upgrades, then compact once.
 let items=seedFurniture(q.items.slice(),legacyPlan&&q.examplesArchived!==true)
 if(legacyPlan&&q.inventoryVersion!==1){
  const matches=exampleMatcher()
  items=items.filter((a,i)=>!a.off||!matches(a,i)).map(withoutShopPrice)
 }
 return snapshot(items.map(updateBestaFinish),light)
}
function snapshot(items,light){
 return {planId,orientationVersion:1,examplesArchived:true,inventoryVersion:1,items,light}
}
function lightState(){return [$('north').selectedIndex,+$('hour').value,$('finish').selectedIndex]}
function applyState(q){
 const current=draft(q)
 items=current.items
 $('north').selectedIndex=current.light[0];$('hour').value=q.light[1];$('finish').selectedIndex=q.light[2]
}
function duplicate(title,q){
 const id=Date.now(),key=slotKey(id)
 if(!storeLocal(key,draft(q))||!storeLocal(versionsKey(),[...versions(),{name:title.slice(0,48),id}])){
  alert('Speicher nicht verfügbar. Bitte exportieren.');return false
 }
 switchProfile(profile,id);return true
}
$('variants').onclick=()=>{
 $('versions').innerHTML=versions().map(v=>'<div class=row><button data-version="'+v.id+'" aria-pressed="'+(variant===v.id)+'">'+safe(v.name)+'</button></div>').join('')
$('variantsBox').showModal()
}
$('versions').onclick=e=>{if(e.target.dataset.version){switchProfile(profile,+e.target.dataset.version);$('variantsBox').close()}}
$('duplicate').onclick=()=>{
 const name=prompt('Name des neuen Entwurfs','Variante '+versions().length)?.trim()
 if(name&&duplicate(name,JSON.parse(state())))$('variantsBox').close()
}
function migrate(){
 if(!legacyPlan||read('versions7.0',null))return
 const old=read(prefix+'names',['Tobi','Anna'])
 const found=[0,1].filter(i=>read('flat.v1.'+i,null)||read(prefix+i,null)||i===0&&read('tobiGym02',null))
 if(!found.length)return
 const vs=[]
 for(const i of found){
  const q=initialPlan(i)
  if(checkPlan(q)&&storeLocal('apartment7.0.'+i,q))vs.push({id:i,name:String(old[i]||'Plan '+(i+1))+' · übernommen'})
 }
 if(vs.length){storeLocal('versions7.0',vs);storeLocal('last7.0',vs.find(o=>o.id===read(prefix+'active',0))?.id??vs[0].id)}
}
