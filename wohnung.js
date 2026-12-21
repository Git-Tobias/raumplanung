const $=id=>document.getElementById(id), map=$('map'),prefix='gym.profiles.'
const pi=Math.PI,C=Math.cos,S=Math.sin
let profile=0,items=[],selected=-1,zone=-1,undo=[],grab=null,three=false,replace=false,mem=Object.create(null),gpu=null,dirty=true,yaw=.03,pitch=1.04,zoom=1.52,keys={}
const get=()=>items[selected], state=()=>JSON.stringify({planId,items,light:lightState()}),safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const names=['Wohnung']
function save(){
 const key=slotKey()
 mem[key]=state()
 try{localStorage.setItem(key,mem[key]);$('saved').textContent='✓ '+names[profile]+' · '+variantName()+' · lokal gespeichert'}
 catch{$('saved').textContent='Speicherung blockiert · Bitte Plan exportieren'}
 queueCloud()
}
function switchProfile(i,n){
 stopConnection()
 profile=i;selected=-1;undo=[];grab=null;mark=[]
 variant=n??read(lastKey(),0)
 if(!versions().some(v=>v.id===variant))variant=versions()[0].id
 const key=slotKey(),p=mem[key]?JSON.parse(mem[key]):read(key,null)
 if(checkPlan(p))applyState(p)
 else applyState(initialPlan(variant===1?1:i))

 storeLocal(lastKey(),variant)
 $('saved').textContent=names[i]+' · '+variantName()+' · automatisch lokal gespeichert'
 refresh();resumeCloud()
}
function remember(previous=state()){undo.push(previous);if(undo.length>50)undo.shift()}
function change(fn){remember();fn();save();refresh()}
function areaBox(){
 if(zone<0)return [leftEdge-20,topEdge-20,W*px+40,D*px+40]
 const p=zones[zone].parts,x=Math.min(...p.map(r=>r[0])),z=Math.min(...p.map(r=>r[1]))
 return [x-27,z-27,Math.max(...p.map(r=>r[0]+r[2]))-x+54,Math.max(...p.map(r=>r[1]+r[3]))-z+54]
}
function option(value,text){return '<option value="'+value+'">'+safe(text)+'</option>'}
function focus(n){measuring=false;zone=n;selected=-1;three=false;v=1;mark=[];refresh()}
function floor(){
 map.setAttribute('viewBox',areaBox().join(' '))
 let html=structureSvg($('finish').selectedIndex)+legendSvg()
 const ids=items.map((_,i)=>i).filter(i=>!items[i].off)
 ids.sort((i,j)=>(items[i].k===32?-1:0)-(items[j].k===32?-1:0))
 for(const i of ids)if(i!==selected)html+=symbol(items[i],i)
 if(get()&&!get().off)html+=symbol(get(),selected)
 map.innerHTML=html+overlays()
}
function warnings(){
 const a=get();if(!a)return gymIssues()
 const r=footprint(a),out=[]
 if(barriers.some(p=>overlap(p,r))||!withinPlan(r))out.push('Wand oder Raumgrenze')
 if(doorAreas.some(p=>overlap(p,r)))out.push('Türbereich prüfen')
 for(const b of items)if(!b.off&&b!==a&&a.k!==32&&b.k!==32&&overlap(r,footprint(b))){
  const pair=[catalog[a.k][1],catalog[b.k][1]]
  if(!(pair.includes('table')&&pair.includes('chair')))out.push(b.name)
 }
 return [out.length?'Überlagerung · '+out.join(', '):'',gymIssues()].filter(Boolean).join(' · ')
}
function refresh(){
 if(!three)v=1
 syncCameraLayout()
 dirty=true
 updateControls()
 $('level').value=zone;$('zone').textContent=zone<0?'Gesamte Wohnung':zones[zone].name+' · '+zones[zone].area+' m²'
 $('undo').disabled=!undo.length
 $('active').innerHTML=option(-1,'Möbelstück auswählen')+items.map((a,i)=>a.off||zone>=0&&whichRoom(a)!==zone&&i!==selected?'':option(i,a.name)).join('')
 $('active').value=selected
 $('editor').hidden=!get()
 const a=get()
 if(a){
  for(const [id,val] of Object.entries({label:a.name,b:a.w,t:a.d,h:a.h,color:a.gym===8?'#141414':a.color,cx:Math.round((a.x-leftEdge)/px),cy:Math.round((a.z-topEdge)/px),move:whichRoom(a),price:a.price??'',product:a.product||''}))$(id).value=val
 }
 $('warning').textContent=warnings()
 $('count').textContent='Entfernte Möbel ('+items.filter(a=>a.off).length+')'
 $('removed').innerHTML=items.map((a,i)=>a.off?'<button data-restore="'+i+'">+ '+safe(a.name)+'</button>':'').join('')
 $('plan').setAttribute('aria-pressed',String(!three));$('space').setAttribute('aria-pressed',String(three&&v===1))
 $('tip').textContent=three?'Zum Drehen ziehen · Zoomen mit Mausrad oder zwei Fingern':'Raum antippen zum Vergrößern · Möbel ziehen oder antippen'
 if(v===2)$('tip').textContent='Ziehen zum Umsehen · Pfeile oder WASD zum Gehen · Startpunkt über Raumwahl'
 if(measuring)$('tip').textContent='Zwei Punkte im Plan antippen · Erneut tippen für neue Messung'
 map.style.visibility=three?'hidden':'visible'
 if(three)drawFlat();else{$('soft').hidden=true;$('gl').hidden=true;floor()}
}
function place(a,n){
 const region=zones[n]||zones[0],parts=region.parts
 const [, ,b,d]=footprint(a)
 for(const [x,z,w,h] of [...parts].sort((a,b)=>b[2]*b[3]-a[2]*a[3])){
  for(let y=z+d/2;y<=z+h-d/2+1;y+=5)for(let u=x+b/2;u<=x+w-b/2+1;u+=5){
   const r=[u-b/2,y-d/2,b,d]
   if(items.some(o=>o!==a&&!o.off&&overlap(r,footprint(o)))||barriers.some(o=>overlap(r,o))||doorAreas.some(o=>overlap(r,o)))continue
   a.x=u;a.z=y;return
  }
 }
 const [x,z,w,h]=parts[0];a.x=x+w/2;a.z=z+h/2
}
function canAdd(){
 if(items.length<maxItems)return true
 alert('Dieser Entwurf enthält bereits '+maxItems+' Einträge einschließlich entfernter Möbel.')
 return false
}
function choose(k){
 if(!replace&&!canAdd())return
 const n=zone>=0?zone:Math.max(0,suggestions.findIndex(ns=>ns.includes(k)))
 change(()=>{
  if(replace&&get()){
   const a=get();if(a.gym!==undefined)return;items[selected]={...makeItem(k,a.x,a.z),r:a.r,w:a.w,d:a.d,seed:a.seed}
  }else{
   const a=makeItem(k,0,0);place(a,n);selected=items.push(a)-1
  }
  three=false;v=1;measuring=false
 })
 $('picker').close()
}
function catalogList(){
 const q=$('search').value.toLowerCase(),first=suggestions[zone]||[]
 const ids=[...new Set([...first,...catalog.map((_,i)=>i)])]
 $('catalog').innerHTML=favoritesList(q)+ids.filter(i=>catalog[i][0].toLowerCase().includes(q)).map(i=>{
  const [name,,w,d,h]=catalog[i]
  return '<button data-k="'+i+'"><span>'+name+'<br><small>'+w+' × '+d+' × '+h+' cm'+(first.includes(i)?' · Raumvorschlag':'')+'</small></span></button>'
 }).join('')||'Keine Treffer'
}
function pick(typ=false){replace=typ;$('pickerTitle').textContent=typ?'Typ ändern':'Möbel hinzufügen';$('search').value='';catalogList();$('picker').showModal()}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())}
map.onpointerdown=e=>{
 if(grab||e.button!==0)return
 if(measuring){const p=point(e);if(mark.length===2)mark=[];mark.push([p.x,p.y]);floor();return}
 const g=e.target.closest('[data-i]')
 if(!g){const target=e.target.closest('[data-zone]');if(target)focus(+target.dataset.zone);return}
 const p=point(e);selected=+g.dataset.i
 grab={pointer:e.pointerId,dx:get().x-p.x,dy:get().z-p.y,old:state(),x:e.clientX,y:e.clientY}
 map.setPointerCapture(e.pointerId);refresh()
}
map.onpointermove=e=>{
 if(!grab||grab.pointer!==e.pointerId||!get()||Math.hypot(grab.x-e.clientX,grab.y-e.clientY)<3)return
 const p=point(e),step=px*+$('snap').value
 get().x=Math.max(leftEdge,Math.min(rightEdge,leftEdge+Math.round((p.x+grab.dx-leftEdge)/step)*step))
 get().z=Math.max(topEdge,Math.min(bottomEdge,topEdge+Math.round((p.y+grab.dy-topEdge)/step)*step))
 if($('magnet').checked)snapItem(get(),items)
 const node=map.querySelector('[data-i="'+selected+'"]')
 node?.setAttribute('transform',symbolTransform(get()))
 if(get()===erg()&&get().assembled){
  const r=footprint({...get(),w:122,d:274})
  const area=map.querySelector('#clearance')
  area?.setAttribute('x',r[0]);area?.setAttribute('y',r[1])
 }
 $('warning').textContent=warnings()
}
map.onlostpointercapture=map.onpointercancel=map.onpointerup=e=>{
 if(!grab||grab.pointer!==e.pointerId)return
 if(grab.old!==state()){remember(grab.old);save()}
 grab=null;refresh()
}

const c=$('soft'),ctx=c.getContext('2d')
let v=1,x=0,z=0,lookX=W/2,lookZ=D/2+14
let triangles=[],origin=null,sceneKey=null,loadingView=false
function drawFlat(){
 const width=stage.clientWidth,height=stage.clientHeight
 if(!three||!width||!height)return
 if(!loadingView){loadingView=true;loadView()}
 if(dirty){
  const key=JSON.stringify([v===2,$('high').checked,lightState(),items])
  dirty=key!==sceneKey
  sceneKey=key
 }
 if(dirty){
  const shapes=apartmentGraph(items,$('high').checked||v===2,$('finish').selectedIndex,v===2)
  if(gpu){
   const A=items.filter(a=>!a.off&&a.k!==32).map(a=>({...a,x:(a.x-leftEdge)/px,z:(a.z-topEdge)/px}))
   try{gpu.update(shapes,{A,W,D,light:lightState()})}catch{gpu.dispose();gpu=null}
  }
  if(!gpu){
   triangles=[];solids.length=0
   for(const s of shapes)appendSolid(s)
   origin=null
  }
  dirty=false
 }
 c.hidden=!!gpu;$('gl').hidden=!gpu
 if(gpu){
  try{gpu.draw({w:width,h:height,walk:v===2,x,z,yaw,pitch,zoom:zoom*.76,walkZoom,W,D,lookX,lookZ})}
  catch{gpu.dispose();gpu=null;sceneKey=null;dirty=true;drawFlat()}
 }else{
  const scale=Math.min(1,Math.sqrt(360000/(width*height)))
  const w=Math.round(width*scale),h=Math.round(height*scale)
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  render()
 }
}
const pointers=new Map(),stage=$('stage')
let walkZoom=1,full=false,previousView=0
function resetInput(){
 pointers.clear();keys={}
}
function setFull(enabled){
 full=enabled;resetInput()
 stage.setAttribute('data-full',full?'yes':'no')
 document.documentElement?.classList.toggle('roomOpen',full)
 $('expand').textContent=full?'Fertig':'Vollbild'
 $('expand').setAttribute('aria-pressed',String(full))
}
function syncCameraLayout(){
 const mode=three?v:0
 if(previousView!==mode){
  resetInput()
  if(!mode)setFull(false)
  else if(window.matchMedia?.('(pointer: coarse), (max-width: 820px)').matches)setFull(true)
  previousView=mode
 }
 stage.setAttribute('data-camera',three?'yes':'no')
 $('cameraBar').hidden=$('zoomBar').hidden=!three
 $('cameraRoom').value=zone
 $('switchMode').textContent=v===2?'3D':'Begehen'
}
function requestView(){
 if(!three||pending)return
 pending=true;requestAnimationFrame(step)
}
function zoomBy(factor){
 if(v===2)walkZoom=Math.max(.75,Math.min(3,walkZoom*factor))
 else zoom=Math.max(.5,Math.min(7,zoom*factor))
 requestView()
}
$('expand').onclick=()=>{setFull(!full);requestView()}
$('zoomIn').onclick=()=>zoomBy(1.25)
$('zoomOut').onclick=()=>zoomBy(.8)
$('recenter').onclick=()=>{
 if(v===2)walk(zone)
 else{pitch=gymFocus(zone)?.75:1.04;yaw=gymFocus(zone)?-.54:.03;overview()}
}
$('switchMode').onclick=()=>v===2?overview():walk(zone)
$('cameraRoom').onchange=e=>{
 const n=+e.target.value
 if(v===2&&n>=0)walk(n)
 else{zone=n;selected=-1;overview()}
}
function preventPageGesture(e){
 if(three&&e.cancelable&&!e.target.closest('select'))e.preventDefault()
}
for(const name of ['gesturestart','gesturechange','gestureend','touchmove'])
 stage.addEventListener(name,preventPageGesture,{passive:false})
stage.addEventListener('contextmenu',preventPageGesture)
function span(){const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
stage.onpointerdown=e=>{
 if(!three||e.target.closest('button,select,#pad,#zoomBar')||pointers.size>=2||e.button!==0)return
 e.preventDefault()
 stage.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,[e.clientX,e.clientY])
}
stage.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!three||!p)return
 if(e.cancelable)e.preventDefault()
 const distance=pointers.size===2?span():0
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size===2){
  const next=span()
  if(distance>5&&next>5)zoomBy(next/distance)
  return
 }
 yaw-=(e.clientX-p[0])*.009
 pitch=Math.max(v===2?-1.35:.16,Math.min(1.55,pitch+(e.clientY-p[1])*.007))
 requestView()
}
stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=e=>pointers.delete(e.pointerId)
stage.addEventListener('wheel',e=>{if(three){e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015))}},{passive:false})
window.onresize=requestView
window.visualViewport?.addEventListener('resize',requestView)
if(window.ResizeObserver)new ResizeObserver(requestView).observe(stage)
document.addEventListener?.('visibilitychange',()=>{resetInput();if(!document.hidden)requestView()})
window.addEventListener('pagehide',e=>{if(!e.persisted)gpu?.dispose()})
$('gl').addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 gpu?.dispose();gpu=null;sceneKey=null;dirty=true
 if(three)requestView()
 updateControls()
})
$('gl').addEventListener('webglcontextrestored',()=>{
 loadingView=false
 if(three)requestView()
})
async function loadView(){
 try{
  if(!window.WebGL2RenderingContext||!$('gl').getContext('webgl2',{antialias:true,alpha:false}))return
  const [T,{RoundedBoxGeometry}]=await Promise.all([import('three'),import('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/geometries/RoundedBoxGeometry.js')])
  gpu=createView(T,RoundedBoxGeometry,$('gl'))
  sceneKey=null;dirty=true
  if(three)drawFlat()
  if(gpu){triangles=[];solids.length=0;frameBuffer=null}
  updateControls()
 }catch{gpu?.dispose();gpu=null;sceneKey=null;dirty=true;if(three)drawFlat()}
}
$('planNumber').textContent=planNumber
$('notePlan').textContent=planNote
const area=zones.reduce((sum,z)=>sum+Number(z.area.replace(',','.')),0)
$('description').textContent=zones.length+' Räume · '+area.toFixed(2).replace('.',',')+' m² laut Flächenangaben. Wandlängen, Öffnungen und Möbel sind aus der Vorlage geschätzt. Die Achsen beginnen oben links am äußeren Planrand.'
const choices=zones.map((r,i)=>option(i,r.name)).join('')
$('level').innerHTML=option(-1,'Ganze Wohnung')+choices
$('cameraRoom').innerHTML=$('level').innerHTML
$('move').innerHTML=option(-1,'Außerhalb')+choices
$('level').onchange=e=>{const n=+e.target.value;if(v===2)walk(n);else focus(n)}
$('all').onclick=()=>focus(-1)
$('plan').onclick=()=>{v=1;three=false;measuring=false;mark=[];refresh()}
$('space').onclick=overview
$('high').onchange=()=>{if(v===2)refresh();else overview()}
$('active').onchange=e=>{selected=+e.target.value;refresh()}
$('add').onclick=$('plus').onclick=()=>pick()
$('replace').onclick=()=>pick(true)
$('close').onclick=()=>$('picker').close()
$('search').oninput=catalogList
$('catalog').onclick=e=>{const fav=e.target.closest('[data-fav]');if(fav){useFavorite(+fav.dataset.fav);return}const el=e.target.closest('[data-k]');if(el)choose(+el.dataset.k)}
$('turn').onclick=()=>change(()=>get().r=(get().r+1)%4)
$('move').onchange=e=>{const n=+e.target.value;if(n>=0)change(()=>{place(get(),n);zone=n;three=false});else refresh()}
$('copy').onclick=()=>canAdd()&&change(()=>{const a={...get()};delete a.seed;place(a,Math.max(0,whichRoom(a)));selected=items.push(a)-1})
$('remove').onclick=()=>change(()=>{get().off=true;selected=-1;$('bin').open=true})
$('removed').onclick=e=>{
 const el=e.target.closest('[data-restore]');if(!el)return
 change(()=>{selected=+el.dataset.restore;get().off=false;zone=whichRoom(get());three=false})
}
$('undo').onclick=()=>{if(undo.length){applyState(JSON.parse(undo.pop()));selected=-1;save();refresh()}}
$('reset').onclick=()=>{if(confirm('Möblierung für '+names[profile]+' zurücksetzen?'))change(()=>{applyState(initialPlan(-1));selected=zone=-1})}
for(const [id,key] of Object.entries({b:'w',t:'d',h:'h',label:'name',color:'color',price:'price',product:'product',cx:'x',cy:'z'})){
 $(id).onchange=e=>{
  const val=e.target.value.trim()
  if(!get()||(!val&&!['price','product'].includes(id))){refresh();return}
  const a={...get(),[key]:id==='label'||id==='color'||id==='product'?val:id==='cx'?leftEdge+px*Number(val):id==='cy'?topEdge+px*Number(val):Number(val)}
  if(validItems([a])&&validExtra(a))change(()=>items[selected]=a);else{refresh();$('warning').textContent='Eingabe prüfen · positive Maße, gültiger Preis oder vollständige URL.'}
 }
}
$('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([state()],{type:'application/json'}))
 link.download='Wohnung-'+names[profile]+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0],p=slotKey();e.target.value='';if(!f)return
 let raw
 try{if(f.size<500000)raw=JSON.parse(await f.text())}catch{}
 if(legacyPlan&&Array.isArray(raw)&&validItems(raw)&&raw.every(o=>o.gym===undefined&&validExtra(o)))raw=initialPlan(-1,raw)
 if(!checkPlan(raw))return alert('Keine gültige Wohnungsdatei.')
 if(slotKey()===p&&confirm('Einrichtung und Licht im aktuellen Entwurf ersetzen?'))change(()=>{applyState(raw);selected=zone=-1})
}
