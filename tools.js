const originals=JSON.stringify({walls,doors,windows2})
let variant=0,part=-1,mark=[],measuring=false
const slotKey=()=> 'apartment7.'+profile+'.'+variant
const versions=()=>read('versions7.'+profile,[{name:'Grundentwurf',id:0}])
const variantName=()=>versions().find(o=>o.id===variant)?.name||'Grundentwurf'
function storeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function initialPlan(i,old){
 const backup=old||read('flat.v1.'+i,null)
 const list=validItems(backup)?backup:furnished()
 for(const a of list)if(whichRoom(a)===1)a.off=true
 const p=read(prefix+i,i===0?read('tobiGym02',null):null)
 let gym=stock()
 if(Array.isArray(p?.[0])&&p[0].length===10&&p[0].every((o,j)=>o&&o.name===data[j][0]&&typeof o.off==='boolean'&&[o.x,o.z,o.w,o.d].every(Number.isFinite)&&[0,1,2,3].includes(o.r))){
  gym=p[0];gym[4].assembled=gym[4].assembled??(p[4]===1)
 }
 return {...JSON.parse(originals),items:list.concat(gym.map(asFurniture)),light:[0,13,0]}
}
function validExtra(o){
 return (o.price==null||Number.isFinite(o.price)&&o.price>=0&&o.price<=1e8)&&
 (o.product==null||typeof o.product==='string'&&o.product.length<=500&&(!o.product||/^https?:\/\//i.test(o.product)))&&
 (o.gym===undefined||Number.isInteger(o.gym)&&o.gym>=0&&o.gym<10&&typeof o.assembled==='boolean')
}
function checkPlan(q){
 if(!q||!validItems(q.items)||!q.items.every(validExtra)||!data.every((_,j)=>q.items.filter(o=>o.gym===j).length===1))return false
 if(!Array.isArray(q.light)||q.light.length!==3||!q.light.every(Number.isFinite)||![0,1,2,3].includes(q.light[0])||![0,1,2,3].includes(q.light[2])||q.light[1]<6||q.light[1]>20)return false
 return [q.walls,q.windows2,q.doors].every((set,i)=>Array.isArray(set)&&set.length<=250&&set.every(p=>Array.isArray(p)&&p.length===(i===2?6:4)&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<3000)&&(i===2||p[2]>0&&p[3]>0)))
}
function lightState(){return [$('north').selectedIndex,+$('hour').value,$('finish').selectedIndex]}
function applyState(q){
 items=q.items
 walls.splice(0,walls.length,...q.walls);windows2.splice(0,windows2.length,...q.windows2);doors.splice(0,doors.length,...q.doors)
 $('north').selectedIndex=q.light[0];$('hour').value=q.light[1];$('finish').selectedIndex=q.light[2]
}
function duplicate(title,q){
 const id=Date.now(),key='apartment7.'+profile+'.'+id
 if(!storeLocal(key,q)||!storeLocal('versions7.'+profile,[...versions(),{name:title.slice(0,48),id}])){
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
 if(read('versions7.0',null))return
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
function erg(){return items.find(o=>o.gym===4)}
function gymIssues(){
 const A=gymArray(items)
 const group=collisions({A:A.map((a,i)=>({...a,off:a.off||whichRoom(items.find(o=>o.gym===i))!==1})),W:362,D:324,H:290,rowing:erg().assembled})
 return zone===1||get()?.gym!==undefined?'Sportzimmer · '+(group.issues.join(', ')||'Geräteflächen frei'):''
}
$('erg').onclick=()=>change(()=>{
 const a=erg(),open=!a.assembled
 selected=items.indexOf(a)
 if(open)a.fold=[a.x,a.z,a.w,a.d]
 Object.assign(a,{assembled:open,off:false,w:open?61:64,d:open?244:84,h:open?103:148})
 if(!open&&Array.isArray(a.fold)&&a.fold.length===4&&a.fold.every(Number.isFinite)&&a.fold.slice(2).every(m=>m>0&&m<1200)){
  ;[a.x,a.z,a.w,a.d]=a.fold
 }
 if(whichRoom(a)===1){
  const b=(a.r%2?open?274:a.d:open?122:a.w)*px/2,d=(a.r%2?open?122:a.w:open?274:a.d)*px/2
  a.x=Math.max(713+b,Math.min(1011-b,a.x));a.z=Math.max(141+d,Math.min(408-d,a.z))
 }
 if(!three)zone=whichRoom(a)
})
$('layout').onclick=()=>$('layouts').showModal()
Array.from($('presets').children).forEach((btn,n)=>btn.onclick=()=>{
 change(()=>{const arr=stock(n);items=items.map(a=>a.gym===undefined?a:asFurniture(arr[a.gym],a.gym));selected=-1;zone=1;three=false;v=1})
 $('layouts').close()
})
function updateControls(){
 const a=get(),isGym=a?.gym!==undefined
 $('erg').textContent=erg().assembled?'RowErg zerlegen':'RowErg aufbauen'
 $('panel').hidden=zone!==1&&!isGym&&zone!==-1
 $('replace').hidden=$('copy').hidden=$('bookmark').hidden=isGym
 $('color').disabled=$('h').disabled=isGym
 $('cost').textContent='Gesamt · '+items.reduce((sum,o)=>sum+(o.off?0:o.price||0),0).toLocaleString('de-DE',{style:'currency',currency:'EUR'})
 $('hourText').textContent=$('hour').value+' Uhr'
 $('walk').setAttribute('aria-pressed',String(v===2));$('pad').hidden=v!==2
 $('ruler').setAttribute('aria-pressed',String(measuring))
 $('lighting').textContent=gpu?'Vereinfachter Sonnenlauf für Mitteleuropa · keine standortgenaue Berechnung.':'Canvas aktiv · Sonnenlicht und Texturen benötigen WebGL.'
 partFields()
}
function favorites(){const list=read('library7.'+profile,[]);return validItems(list)?list:[]}
$('bookmark').onclick=()=>{
 const a=get();if(!a||a.gym!==undefined)return
 const list=favorites().filter(o=>o.name!==a.name)
 if(storeLocal('library7.'+profile,[...list,a]))$('saved').textContent=a.name+' · unter „Möbel hinzufügen“ gespeichert'
}
function favoritesList(q){return favorites().map((a,i)=>a.name.toLowerCase().includes(q)?'<button data-fav="'+i+'">★ '+safe(a.name)+' · '+(a.price||0)+' €</button>':'').join('')}
function useFavorite(i){
 const a=favorites()[i];if(!a)return
 change(()=>{if(replace&&get()){a.x=get().x;a.z=get().z;items[selected]=a}else{place(a,Math.max(0,zone));selected=items.push(a)-1}three=false;v=1})
 $('picker').close()
}
$('ruler').onclick=()=>{measuring=!measuring;mark=[];three=false;v=1;part=-1;refresh()}
function overlays(){
 let result=''
 const a=erg()
 if(a.assembled&&!a.off){
  const [x,z,b,d]=footprint({...a,w:122,d:274})
  result+=rectSvg(x,z,b,d,'#86ddbc33',0,'stroke="#126451" stroke-dasharray="6 4" stroke-width="2"')
 }
 const p=partsSet()[part]
 if(p){
  const [x,z,w,d]=p
  result+=p.length===6?'<path d="M'+x+' '+z+' l'+p[4]+' '+p[5]+'" stroke="#cc5d40" stroke-width="7"/>':rectSvg(x,z,w,d,'#c24620',0,'stroke="#eaa282" stroke-width="3"')
 }
 if(mark.length){
  const [[x,y],[u,b]=[x,y]]=mark
  const label=(Math.hypot(u-x,b-y)/px).toFixed(1).replace('.',',')+' cm'
  result+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+b+'" stroke="#bc3927" stroke-width="3"/>'
  for(const [x,y] of mark)result+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#bc3927"/>'
  if(mark.length===2){
   result+='<text x="'+(x+u)/2+'" y="'+((y+b)/2-12)+'" text-anchor="middle" fill="#a73323" stroke="white" paint-order="stroke" stroke-width="5" font-size="18">'+label+'</text>'
   $('tip').textContent='Abstand · '+label+' · Tippen für neue Messung'
  }
 }
 return '<g pointer-events="none">'+result+'</g>'
}
const partsSet=()=>[walls,doors,windows2][$('kind').selectedIndex]
function partFields(){
 const set=partsSet()
 $('element').innerHTML=option(-1,'Bauteil wählen')+set.map((p,i)=>option(i,(i+1)+' · '+Math.round(Math.max(Math.abs(p[2]),Math.abs(p[3]))/px)+' cm')).join('')
 $('element').value=part
 const p=set[part]
 $('structureFields').innerHTML=p?p.map((n,i)=>'<label>'+['X','Y',p.length===6?'Zu ΔX':'Breite',p.length===6?'Zu ΔY':'Tiefe','Auf ΔX','Auf ΔY'][i]+' cm<input type=number step="0.1" data-pos="'+i+'" value="'+((n-(i===0?144:i===1?121:0))/px).toFixed(1)+'"></label>').join(''):''
 $('rotatePart').disabled=$('dropPart').disabled=!p
}
$('kind').onchange=()=>{part=-1;refresh()}
$('element').onchange=e=>{part=+e.target.value;zone=-1;three=false;v=1;refresh()}
$('structureFields').onchange=e=>{
 const i=+e.target.dataset.pos,p=partsSet()[part],n=Number(e.target.value)
 if(!p||!Number.isFinite(n)||Math.abs(n)>1500||(p.length===4&&i>1&&n<1)){refresh();return}
 change(()=>p[i]=n*px+(i===0?144:i===1?121:0))
}
$('morePart').onclick=()=>change(()=>{
 const [u,b,w,h]=areaBox()
 part=partsSet().push([u+w/2,b+h/2,...($('kind').selectedIndex===1?[68,0,0,68]:[80,9])])-1
 three=false;v=1
})
$('dropPart').onclick=()=>change(()=>{partsSet().splice(part,1);part=-1})
$('rotatePart').onclick=()=>change(()=>{
 const p=partsSet()[part]
 if(p.length===4)[p[2],p[3]]=[p[3],p[2]]
 else [p[2],p[3],p[4],p[5]]=[-p[3],p[2],-p[5],p[4]]
})

function overview(){
 if(v===2||!three){pitch=zone===1?.75:1.04;yaw=zone===1?-.54:.03}
 v=1;three=true;mark=[];measuring=false;part=-1
 const [l,t,w,h]=areaBox()
 lookX=(l+w/2-144)/px;lookZ=(t+h/2-121)/px
 zoom=1.5*900/Math.max(w,h)
 refresh()
}
function walk(n){resetInput();walkZoom=1
 const i=n<0?0:n;zone=i;three=true;v=2;selected=-1;mark=[];measuring=false;part=-1
 const starts=[[381,585],[758,421],[586,549],[955,545],[763,842],[553,819]]
 const [u,b]=starts[i]
 x=(u-144)/px;z=(b-121)/px;pitch=.21;yaw=i===1?-.53:i===2?pi/2:i===3?.9:i===4?-.5:0
 refresh()
}
$('walk').onclick=()=>walk(zone)
let pending=false,last=0
function wake(){if(v===2)requestView()}
function free(x,z){const u=x*px+144,b=z*px+121
 return (zones.some(zone=>inside(u,b,zone.parts))||doors.some(([p,q,w,h])=>inside(u,b,[[Math.min(p,p+w)-12,Math.min(q,q+h)-12,Math.abs(w)+24,Math.abs(h)+24]])))&&!walls.some(p=>overlap([u-4,b-4,8,8],p))}
function step(now){
 pending=false
 const dt=Math.min(.05,(now-last)/1000)*135;last=now
 if(!three)return
 if(v!==2){drawFlat();return}
 const f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),r=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
 if(!f&&!r){drawFlat();return}
 
 const nx=x+dt*(r*C(yaw)-f*S(yaw)),nz=z-dt*(f*C(yaw)+r*S(yaw))
 if(free(nx,z))x=nx
 if(free(x,nz))z=nz
 drawFlat();wake()
}
window.onkeydown=e=>{
 if(e.key==='Escape'&&full){setFull(false);requestView();return}
 if(v!==2||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||document.querySelector('dialog[open]'))return
 if(/^(w|a|s|d|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/i.test(e.key)){e.preventDefault();keys[e.key.toLowerCase()]=1;wake()}
}
window.onkeyup=e=>delete keys[e.key.toLowerCase()]
window.onblur=resetInput
for(const b of $('pad').children){
 b.onpointerdown=e=>{e.stopPropagation();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=1;wake()}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>delete keys[b.dataset.key]
}
for(const id of ['finish','north','hour'])$(id).onchange=()=>{save();if(!three)overview();else refresh()}
$('print').onclick=()=>{
 const scale=+$('paper').value
 const old={zone,selected,part,mark}
 zone=selected=part=-1;mark=[];floor()
 const [,,w,h]=areaBox()
 map.style.setProperty('--paperWidth',w/px/scale+'mm')
 map.style.setProperty('--paperHeight',h/px/scale+'mm')
 $('printhead').innerHTML='<h2>Wohnung · '+safe(variantName())+' · 1 : '+scale+'</h2><p>Maße aus der Vorlage geschätzt · Kontrollstrecke 1 m</p><div style="border-top:1mm solid black;width:'+1000/scale+'mm"></div>'
 window.onafterprint=()=>{zone=old.zone;selected=old.selected;part=old.part;mark=old.mark;refresh();window.onafterprint=null}
 window.print()
}
