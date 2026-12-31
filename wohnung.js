const $=id=>document.getElementById(id), map=$('map'),prefix='gym.profiles.'
const pi=Math.PI,C=Math.cos,S=Math.sin
let profile=0,items=[],selected=-1,zone=-1,undo=[],grab=null,three=false,replace=false,mem=Object.create(null),gpu=null,dirty=true,yaw=.03,pitch=1.04,zoom=1,keys={}
const get=()=>items[selected], state=()=>JSON.stringify(snapshot(items,lightState())),safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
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
 if(zone<0)return [viewLeft-20,viewTop-20,viewRight-viewLeft+40,viewBottom-viewTop+40]
 const p=zoneBounds(zones[zone]),x=Math.min(...p.map(r=>r[0])),z=Math.min(...p.map(r=>r[1]))
 return [x-27,z-27,Math.max(...p.map(r=>r[0]+r[2]))-x+54,Math.max(...p.map(r=>r[1]+r[3]))-z+54]
}
function option(value,text){return '<option value="'+value+'">'+safe(text)+'</option>'}
function focus(n){planCamera=null;measuring=false;zone=n;selected=-1;three=false;v=1;mark=[];refresh()}
// The SVG camera is local to the view. Keep the full clip, scale and print
// dimensions independent of zoom and use the inverse CTM for all pointer input.
let planCamera=null
function planFrame(){
 const [l,t,w,h]=areaBox()
 if(planCamera?.zone!==zone)planCamera=null
 const {x,z,scale}=planCamera??{x:l+w/2,z:t+h/2,scale:1}
 const frame=[x-w/(2*scale),z-h/(2*scale),w/scale,h/scale]
 map.setAttribute('viewBox',frame.join(' '))
 map.setAttribute('data-detail',scale>2?'yes':'no')
 $('zoomIn').disabled=scale>=16
 $('zoomOut').disabled=$('recenter').disabled=!planCamera
 return frame
}
function movePlan(factor,from,to=from){
 const [l,t,w,h]=areaBox()
 const {x,z,scale}=planCamera??{x:l+w/2,z:t+h/2,scale:1}
 const next=Math.max(1,Math.min(16,scale*factor))
 const u=from?from.x-(to.x-x)*scale/next:x
 const b=from?from.y-(to.y-z)*scale/next:z
 planCamera=next<=1.00001?null:{zone,scale:next,x:Math.max(l,Math.min(l+w,u)),z:Math.max(t,Math.min(t+h,b))}
 planFrame()
}
function floor(){
 const box=areaBox()
 planFrame()
 stage.style.setProperty('--frame-ratio',box[3]/box[2])
 const finish=$('finish').selectedIndex
 let html='<g id="planLabels">'+orientationSvg()+legendSvg()+'</g>'
 const ids=items.map((_,i)=>i).filter(i=>!items[i].off)
 const layerOf=a=>isRug(a)?-1:portable(a)||a.k===nineMoods?1:0
 ids.sort((i,j)=>layerOf(items[i])-layerOf(items[j])||(i===selected)-(j===selected))
 for(const i of ids){
  if(zone>=0&&!overlap(footprint(items[i]),box,0))continue
  const node=symbol(items[i],i)
  html+=belongsHere(items[i])?node:'<g opacity=".38" pointer-events="none">'+node+'</g>'
 }
 const front=overlays()
 // Keep the many fixed boards and fittings in the DOM while editing furniture.
 // The clip hides unrelated rooms in the margins of a non-square viewport.
 const layer=map.querySelector?.('#architecture')
 if(layer&&layer.dataset.finish===String(finish)){
  map.querySelector('#frame').innerHTML=rectSvg(...box,'white')
  map.querySelector('#contents').innerHTML=html
  map.querySelector('#front').innerHTML=front
 }else{
  map.innerHTML='<defs><clipPath id="frame">'+rectSvg(...box,'white')+'</clipPath></defs>'+
   '<g clip-path="url(#frame)"><g id="architecture" data-finish="'+finish+'">'+structureSvg(finish)+'</g>'+
   '<g id="contents">'+html+'</g></g><g id="front">'+front+'</g>'
 }
}
function warnings(){
 const a=get();if(!a)return gymIssues()
 const areas=furnitureAreas(a),out=[]
 const hits=p=>areas.some(r=>overlap(p,r))
 if(barriers.some(hits)||areas.some(r=>!withinPlan(r)))out.push('Wand oder Raumgrenze')
 if(a.k===nineMoods){
  const u=Math.sin(a.r*pi/2),v=Math.cos(a.r*pi/2)
  const back=footprint({...a,x:a.x+u*px*(a.d/2+1),z:a.z-v*px*(a.d/2+1),d:3})
  if(!walls.some(r=>overlap(back,r,0)))out.push('Wandkontakt prüfen')
  if((a.mount??112)+a.h>H)out.push('Deckenhöhe prüfen')
 }
 if(heating.some(hits)&&!isRug(a))out.push('Heizkörper')
 if(wetAreas.some(hits))out.push('Bodengleiche Dusche')
 if(doorAreas.some(hits))out.push('Türbereich prüfen')
 for(const b of items)if(!b.off&&b!==a&&!isRug(a)&&!isRug(b)&&!separated(a,b)&&furnitureAreas(b).some(hits)){
  if((a.gym===0&&b.gym===1)||(a.gym===1&&b.gym===0))continue // Bench inside its rack.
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
 $('active').innerHTML=option(-1,'Objekt auswählen')+items.map((a,i)=>a.off||zone>=0&&whichRoom(a)!==zone&&i!==selected?'':option(i,a.name)).join('')
 $('active').value=selected
 $('editor').hidden=!get()
 const a=get()
 $('lightToggle').hidden=!a||!portable(a)
 $('lightToggle').textContent=a?.lit?'Licht ausschalten':'Licht einschalten'
 $('mountField').hidden=a?.k!==nineMoods
 if(a?.k===nineMoods)$('mount').value=a.mount??112
 $('tray').hidden=a?.k!==homary
 if(a?.k===homary){
  $('tray').textContent=a.trayOpen?'Tablett schließen':'Tablett aufschwenken'
  $('tray').setAttribute('aria-expanded',String(!!a.trayOpen))
 }
 if(a){
  for(const [id,val] of Object.entries({label:a.name,b:a.w,t:a.d,h:a.h,color:a.gym===8?'#141414':a.color,cx:Math.round((a.x-leftEdge)/px),cy:Math.round((a.z-topEdge)/px),move:whichRoom(a),price:a.price??'',product:a.product||''}))$(id).value=val
 }
 $('warning').textContent=warnings()
 $('plan').setAttribute('aria-pressed',String(!three));$('space').setAttribute('aria-pressed',String(three&&v===1))
 $('tip').textContent=three?'Zum Drehen ziehen · Zoomen mit Mausrad oder zwei Fingern':'Mit Mausrad oder zwei Fingern zoomen · Freie Fläche ziehen · Begehen startet im Ausschnitt'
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
   if(items.some(o=>o!==a&&!o.off&&isRug(a)===isRug(o)&&furnitureAreas(o).some(p=>overlap(r,p)))||placementBarriers.some(o=>overlap(r,o))||doorAreas.some(o=>overlap(r,o)))continue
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
   const a=get();if(a.gym!==undefined)return;items[selected]={...makeItem(k,a.x,a.z),r:a.r,...(k===homary||k===melva||k===ande||livingProducts[k]||catalog[k][1]==='kitchen'?{}:{w:a.w,d:a.d}),seed:a.seed}
  }else{
   const a=makeItem(k,0,0);place(a,n);selected=items.push(a)-1
  }
  three=false;v=1;measuring=false
 })
 $('picker').close()
}
function catalogList(){
 if(zone<0&&!replace){
  $('catalog').innerHTML='<div class="destinations">'+roomButtons()+'</div>'
  return
 }
 const q=$('search').value.toLowerCase().trim(),first=suggestions[zone]||[]
 const ids=[...new Set([...first,...catalog.map((_,i)=>i)])]
 $('catalog').innerHTML=equipmentList(q)+favoritesList(q)+ids.filter(i=>catalog[i][0].toLowerCase().includes(q)).map(i=>{
  const [name,,w,d,h]=catalog[i]
  return '<button data-k="'+i+'"><span>'+name+'<br><small>'+w+' × '+d+' × '+h+' cm'+(first.includes(i)?' · Raumvorschlag':'')+'</small></span></button>'
 }).join('')||'Keine Treffer'
}
function pick(typ=false){
 replace=typ
 const destination=zone<0&&!replace
 $('pickerTitle').textContent=typ?'Typ ändern':destination?'In welchen Raum?':zones[zone].name
 $('search').hidden=destination
 $('search').placeholder=gymFocus(zone)?'Möbel und Geräte suchen …':'Möbel suchen …'
 $('search').value=''
 catalogList()
 if(!$('picker').open)$('picker').showModal()
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())}
const planPointers=new Map()
function planGesture(){
 const [a,b]=planPointers.values()
 return {mid:point({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2}),
  distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
}
function cancelPlanInput(){
 planPointers.clear()
 const prev=grab
 grab=null
 if(prev?.dragging){
  items=JSON.parse(prev.old).items
  selected=prev.selection
  refresh()
 }
}
map.onpointerdown=e=>{
 if(three||e.button!==0||planPointers.size>=2)return
 map.setPointerCapture(e.pointerId)
 if(planPointers.size){
  // A second finger changes the entire gesture to pan/zoom, even on a lamp.
  const [first]=planPointers.values()
  cancelPlanInput()
  planPointers.set(first.pointerId,first)
  planPointers.set(e.pointerId,e)
  return
 }
 planPointers.set(e.pointerId,e)
 const g=e.target.closest('[data-i]'),room=e.target.closest('[data-zone]')
 const i=g&&!measuring?+g.dataset.i:-1,p=point(e)
 grab={i,selection:selected,room:room?+room.dataset.zone:-1,
  dx:items[i]?.x-p.x,dy:items[i]?.z-p.y,x:e.clientX,y:e.clientY}
}
map.onpointermove=e=>{
 const last=planPointers.get(e.pointerId)
 if(!last)return
 if(planPointers.size===2){
  const before=planGesture()
  planPointers.set(e.pointerId,e)
  const after=planGesture()
  if(before.distance>5&&after.distance>5)movePlan(after.distance/before.distance,before.mid,after.mid)
  return
 }
 planPointers.set(e.pointerId,e)
 if(grab&&!grab.moved){
  if(Math.hypot(grab.x-e.clientX,grab.y-e.clientY)<(e.pointerType==='touch'?7:3))return
  grab.moved=true
  if(grab.i>=0){
   grab.dragging=true;grab.old=state();selected=grab.i;refresh()
  }
 }
 if(!grab?.dragging){
  if(planCamera)movePlan(1,point(last),point(e))
  return
 }
 const old={...get()}
 const p=point(e),step=px*+$('snap').value
 get().x=Math.max(viewLeft,Math.min(viewRight,leftEdge+Math.round((p.x+grab.dx-leftEdge)/step)*step))
 get().z=Math.max(viewTop,Math.min(viewBottom,topEdge+Math.round((p.y+grab.dy-topEdge)/step)*step))
 if($('magnet').checked)snapItem(get(),items)
 carryLamps(old,get(),items)
 for(const lamp of items)if(!lamp.off&&onTop(lamp,get()))map.querySelector('[data-i="'+items.indexOf(lamp)+'"]')?.setAttribute('transform',symbolTransform(lamp))
 const node=map.querySelector('[data-i="'+selected+'"]')
 node?.setAttribute('transform',symbolTransform(get()))
 if(rowerHere()&&get()===erg()&&get().assembled){
  const r=footprint({...get(),w:122,d:274})
  const area=map.querySelector('#clearance')
  area?.setAttribute('x',r[0]);area?.setAttribute('y',r[1])
 }
 $('warning').textContent=warnings()
}
map.onlostpointercapture=map.onpointercancel=map.onpointerup=e=>{
 if(!planPointers.delete(e.pointerId))return
 if(e.type!=='pointerup'){cancelPlanInput();return}
 const action=grab
 grab=null
 if(!action)return
 if(action.dragging){
  if(zone>=0&&get()&&!belongsHere(get()))zone=whichRoom(get())
  if(action.old!==state()){remember(action.old);save()}
  refresh()
 }else if(!action.moved){
  if(measuring){
   const p=point(e);if(mark.length===2)mark=[]
   mark.push([p.x,p.y]);floor()
  }else if(action.i>=0){selected=action.i;refresh()}
  else if(action.room>=0&&!planCamera&&action.room!==zone)focus(action.room)
 }
}

const c=$('soft'),ctx=c.getContext('2d')
let v=1,x=0,z=0,lookX=W/2,lookZ=D/2+14
// Fit all eight corners in portrait and landscape with the same projection in
// both renderers. Only resizing changes the fit while orbiting or zooming.
const orbitFov=24,orbitFocal=.5/Math.tan(orbitFov*pi/360),lookY=92
let frameCorners=[]
function frameRoom(w,h){
 frameCorners=[]
 for(const a of [-w/2,w/2])for(const d of [-h/2,h/2])for(const b of [-lookY-22,($('high').checked?H:170)-lookY]){
  const along=a*S(yaw)+d*C(yaw)
  const depth=along*C(pitch)+b*S(pitch)
  const width=Math.abs(a*C(yaw)-d*S(yaw))
  const height=Math.abs(along*S(pitch)-b*C(pitch))
  frameCorners.push([depth,width,height])
 }
}
function orbitDistance(aspect){
 let distance=1
 for(const [near,w,h] of frameCorners)distance=Math.max(distance,near+orbitFocal*Math.max(w/aspect,h)/.46)
 return distance/zoom
}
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
   const rugs=items.filter(a=>!a.off&&isRug(a))
   const A=items.filter(a=>!a.off&&!isRug(a)&&a.k!==nineMoods).map(a=>({...a,
    contactHeight:portable(a)?lightHeight(a,items,rugs):Math.max(0,...rugs.filter(b=>overlap(footprint(a),footprint(b))).map(b=>b.h)),
    x:(a.x-leftEdge)/px,z:(a.z-topEdge)/px}))
   try{gpu.update(shapes,{A,W:sceneW,D:sceneD,light:lightState()})}catch{gpu.dispose();gpu=null}
  }
  if(!gpu){
   triangles=[];solids.length=0
   for(const s of shapes)if(s.surface.mapKind!=='clearGlass'&&s.surface.mapKind!=='sash')appendSolid(s)
   for(const s of shapes)if(s.surface.mapKind==='sash')appendSolid(s)
   for(const s of shapes)if(s.surface.mapKind==='clearGlass')appendSolid(s)
   origin=null
  }
  dirty=false
 }
 c.hidden=!!gpu;$('gl').hidden=!gpu
 if(gpu){
  try{gpu.draw({w:width,h:height,walk:v===2,x,z,yaw,pitch,walkZoom:walkScale(width/height),lookX,lookZ})}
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
function walkScale(aspect){
 // Keep both sides of the shower in view at the bathroom entrance on phones.
 return walkZoom*(zones[zone]?.shower?Math.min(.91,aspect*1.08):1)
}
function resetInput(){
 pointers.clear();keys={};cancelPlanInput()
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
 $('cameraBar').hidden=!three
 $('zoomBar').hidden=false
 if(three)$('zoomIn').disabled=$('zoomOut').disabled=$('recenter').disabled=false
 $('cameraRoom').value=zone
 $('switchMode').textContent=v===2?'3D':'Begehen'
}
function requestView(){
 if(!three||pending)return
 pending=true;requestAnimationFrame(step)
}
function zoomBy(factor){
 if(!three)return movePlan(factor)
 if(v===2)walkZoom=Math.max(.75,Math.min(3,walkZoom*factor))
 else zoom=Math.max(.5,Math.min(7,zoom*factor))
 requestView()
}
$('expand').onclick=()=>{setFull(!full);requestView()}
$('zoomIn').onclick=()=>zoomBy(1.25)
$('zoomOut').onclick=()=>zoomBy(.8)
$('recenter').onclick=()=>{
 if(!three){planCamera=null;planFrame();return}
 if(v===2)walk(zone)
 else overview()
}
$('switchMode').onclick=()=>v===2?overview():startWalk()
$('cameraRoom').onchange=e=>{
 planCamera=null
 const n=+e.target.value
 if(v===2&&n>=0)walk(n)
 else{zone=n;selected=-1;overview()}
}
function preventPageGesture(e){
 if((three||e.target.closest('#map'))&&e.cancelable&&!e.target.closest('select'))e.preventDefault()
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
stage.addEventListener('wheel',e=>{
 if(!three&&!e.target.closest('#map'))return
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1)
 const factor=Math.exp(-delta*.0015)
 if(three)zoomBy(factor)
 else if(!planPointers.size)movePlan(factor,point(e))
},{passive:false})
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
if(outside)$('north').innerHTML+=option(4,'Luftbild · '+Math.round(outside.north)+'°')
$('rooms').innerHTML=roomButtons()
const indoor=zones.filter(r=>!r.outdoor)
const area=indoor.reduce((sum,z)=>sum+Number(z.area.replace(',','.')),0)
$('description').textContent=indoor.length+' Innenräume · '+area.toFixed(2).replace('.',',')+' m² laut Vorlage. Ein gemeinsamer Maßstab gilt für Plan, Möbel und 3D. Aus Bildern abgeleitete Maße sind Näherungen. Die Koordinaten beginnen an der linken oberen Hausecke.'
const choices=zones.map((r,i)=>option(i,r.name)).join('')
$('level').innerHTML=option(-1,'Ganze Wohnung')+choices
$('cameraRoom').innerHTML=$('level').innerHTML
$('move').innerHTML=option(-1,'Außerhalb')+choices
$('level').onchange=e=>selectRoom(+e.target.value)
$('all').onclick=()=>selectRoom(-1)
$('plan').onclick=()=>{if(three&&planCamera)zone=planCamera.zone;v=1;three=false;measuring=false;mark=[];refresh()}
$('space').onclick=()=>overview()
$('high').onchange=()=>{if(v===2)refresh();else overview(three)}
$('active').onchange=e=>{selected=+e.target.value;refresh()}
$('add').onclick=$('plus').onclick=()=>pick()
$('replace').onclick=()=>pick(true)
$('close').onclick=()=>$('picker').close()
$('search').oninput=catalogList
$('catalog').onclick=e=>{
 const destination=e.target.closest('[data-room]')
 if(destination){focus(+destination.dataset.room);pick();return}
 const device=e.target.closest('[data-device]')
 if(device&&gymFocus(zone)){restore(+device.dataset.device);$('picker').close();return}
 const fav=e.target.closest('[data-fav]');if(fav){useFavorite(+fav.dataset.fav);return}const el=e.target.closest('[data-k]');if(el)choose(+el.dataset.k)}
$('tray').onclick=()=>{if(get()?.k===homary)change(()=>{get().trayOpen=!get().trayOpen})}
$('lightToggle').onclick=()=>{if(get()&&portable(get()))change(()=>{get().lit=!get().lit})}
$('turn').onclick=()=>change(()=>{const a=get(),old={...a};a.r=(a.r+1)%4;carryLamps(old,a,items)})
$('move').onchange=e=>{const n=+e.target.value;if(n>=0)change(()=>{const old={...get()};place(get(),n);carryLamps(old,get(),items);zone=n;three=false});else refresh()}
$('copy').onclick=()=>canAdd()&&change(()=>{const a={...get()};delete a.seed;place(a,Math.max(0,whichRoom(a)));selected=items.push(a)-1})
$('remove').onclick=()=>change(()=>{get().off=true;selected=-1;$('bin').open=true})
$('removed').onclick=e=>{
 const el=e.target.closest('[data-restore]');if(!el)return
 restore(+el.dataset.restore)
}
$('undo').onclick=()=>{if(undo.length){applyState(JSON.parse(undo.pop()));selected=-1;save();refresh()}}
$('reset').onclick=()=>{if(zone<0&&confirm('Einrichtung und Licht der ganzen Wohnung einschließlich Terrasse zurücksetzen?'))change(()=>{applyState(initialPlan(-1));selected=zone=-1})}
for(const [id,key] of Object.entries({mount:'mount',b:'w',t:'d',h:'h',label:'name',color:'color',price:'price',product:'product',cx:'x',cy:'z'})){
 $(id).onchange=e=>{
  const val=e.target.value.trim()
  if(!get()||(!val&&!['price','product'].includes(id))){refresh();return}
  const a={...get(),[key]:id==='label'||id==='color'||id==='product'?val:id==='cx'?leftEdge+px*Number(val):id==='cy'?topEdge+px*Number(val):Number(val)}
  if(id==='price'&&!val)delete a.price
  if(validItems([a])&&validExtra(a))change(()=>{
   if(key==='x'||key==='z')carryLamps(get(),a,items)
   items[selected]=a
   if(zone>=0&&(key==='x'||key==='z'))zone=whichRoom(a)
  });else{refresh();$('warning').textContent='Eingabe prüfen · positive Maße, gültiger Preis oder vollständige URL.'}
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
