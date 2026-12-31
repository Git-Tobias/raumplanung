function erg(){return items.find(o=>o.gym===4)}
function gymIssues(){
 if(!gymFocus(zone)||!items.some(o=>o.gym!==undefined&&!o.off&&belongsHere(o)))return ''
 const A=gymArray(items)
 const group=collisions({A:A.map((a,i)=>({...a,off:a.off||!gymFocus(whichRoom(items.find(o=>o.gym===i)))})),...gymSize,rowing:erg().assembled},
  ([x,z,w,d])=>covers(zones[gymZone].parts,[gymX+x*px,gymZ+z*px,w*px,d*px]))
 return zones[gymZone].name+' · '+(group.issues.join(', ')||'Geräteflächen frei')
}
function belongsHere(a){return zone<0||whichRoom(a)===zone}
function canRestore(a){
 return a.off&&(a.gym===undefined?belongsHere(a):gymFocus(zone))
}
function roomItems(){return items.filter(a=>!a.off&&belongsHere(a))}
function roomButtons(){
 return zones.map((r,i)=>'<button data-room="'+i+'"><span>'+safe(r.name)+'</span><small>'+safe(r.area)+' m²</small></button>').join('')
}
function selectRoom(n){
 planCamera=null
 if(!three){focus(n);return}
 if(v===2&&n>=0)walk(n)
 else{zone=n;selected=-1;overview()}
}
$('rooms').onclick=e=>{
 const b=e.target.closest('[data-room]')
 if(b){selectRoom(+b.dataset.room);if(compact?.matches)panelState(false)}
}
$('clearRoom').onclick=()=>{
 if(zone<0)return
 const active=roomItems()
 if(!active.length)return
 const label=zones[zone].name
 const count=active.length===1?'1 Objekt wird':active.length+' Objekte werden'
 if(!confirm(label+' leerräumen? '+count+' entfernt. Du kannst die Aktion mit „Rückgängig“ zurücknehmen.'))return
 change(()=>{
  for(const a of active)a.off=true
  selected=-1;mark=[];measuring=false;grab=null
 })
}
function restore(i){
 const a=items[i]
 if(!a||!canRestore(a))return
 change(()=>{
  if(a.gym!==undefined&&!belongsHere(a))place(a,gymZone)
  selected=i;a.off=false;zone=whichRoom(a);three=false;measuring=false;mark=[]
 })
}
function rowerHere(){
 const a=erg()
 return gymFocus(zone)&&a&&!a.off&&whichRoom(a)===zone
}
function equipmentList(q){
 if(!gymFocus(zone)||replace)return ''
 return items.map((o,i)=>o.gym!==undefined&&canRestore(o)&&o.name.toLowerCase().includes(q)?
  '<button data-device="'+i+'"><span>'+safe(o.name)+'<br><small>Gerät zurückstellen · '+o.w+' × '+o.d+' cm</small></span></button>':'').join('')
}
function roomControls(){
 const room=zones[zone],active=roomItems(),whole=zone<0
 $('rooms').hidden=!whole||!!get()
 $('all').hidden=whole
 $('panel').hidden=!gymFocus(zone)
 $('erg').hidden=!rowerHere()
 $('layout').textContent='Geräte stellen'
 $('plus').textContent=gymFocus(zone)?'+ Möbel & Geräte':'+ Möbel'
 $('clearRoom').hidden=whole
 $('clearRoom').disabled=!active.length
 $('clearRoom').textContent=room?.outdoor?'Terrasse leerräumen':'Raum leerräumen'
 $('reset').hidden=!whole
 $('roomInfo').textContent=room?.outdoor?deckInfo(room.outdoor):room?.shower?showerInfo(room):room?.name==='Küche'?'Nach Fotos nachgebildet. Schrankmaße, Geräte und Farbtöne sind angenähert.':''
 $('roomInfo').hidden=!$('roomInfo').textContent
 $('cost').hidden=!active.some(a=>a.price!=null)
 $('cost').textContent=(whole?'Gesamt':room?.outdoor?'Terrasse':'Raum')+' · '+active.reduce((sum,o)=>sum+(o.price||0),0).toLocaleString('de-DE',{style:'currency',currency:'EUR'})
 const removed=items.filter(canRestore)
 $('bin').hidden=!removed.length
 $('count').textContent='Entfernte Objekte ('+removed.length+')'
 $('removed').innerHTML=items.map((a,i)=>canRestore(a)?'<button data-restore="'+i+'">+ '+safe(a.name)+'</button>':'').join('')
}
$('erg').onclick=()=>rowerHere()&&change(()=>{
 const a=erg(),open=!a.assembled
 selected=items.indexOf(a)
 if(open)a.fold=[a.x,a.z,a.w,a.d]
 Object.assign(a,{assembled:open,off:false,w:open?61:64,d:open?244:84,h:open?103:148})
 if(!open&&Array.isArray(a.fold)&&a.fold.length===4&&a.fold.every(Number.isFinite)&&a.fold.slice(2).every(m=>m>0&&m<1200)){
  ;[a.x,a.z,a.w,a.d]=a.fold
 }
 if(gymFocus(whichRoom(a))){
  const b=(a.r%2?open?274:a.d:open?122:a.w)*px/2,d=(a.r%2?open?122:a.w:open?274:a.d)*px/2
  a.x=Math.max(gymX+b,Math.min(gymX+gymWidth-b,a.x));a.z=Math.max(gymZ+d,Math.min(gymZ+gymDepth-d,a.z))
 }
 if(!three)zone=whichRoom(a)
})
$('layout').onclick=()=>{if(gymFocus(zone))$('layouts').showModal()}
Array.from($('presets').children).forEach((btn,n)=>btn.onclick=()=>{
 if(!gymFocus(zone))return
 change(()=>{
  const arr=stock(n)
  items=items.map(a=>{
   if(a.gym===undefined||!belongsHere(a))return a
   if(n===2)return {...a,off:true}
   return {...a,...asFurniture(arr[a.gym],a.gym),name:a.name,fold:undefined}
  })
  selected=-1;three=false;v=1;mark=[];measuring=false
 })
 $('layouts').close()
})
function updateControls(){
 const a=get(),isGym=a?.gym!==undefined
 $('erg').textContent=erg()?.assembled?'RowErg zerlegen':'RowErg aufbauen'
 roomControls()
 $('replace').hidden=$('copy').hidden=$('bookmark').hidden=isGym
 $('color').disabled=$('h').disabled=isGym
 $('hourText').textContent=$('hour').value+' Uhr'
 $('walk').setAttribute('aria-pressed',String(v===2));$('pad').hidden=v!==2
 $('ruler').setAttribute('aria-pressed',String(measuring))
 $('lighting').textContent=gpu?'Vereinfachter Sonnenlauf für Mitteleuropa · keine standortgenaue Berechnung.':'Canvas aktiv · Sonnenlicht und Texturen benötigen WebGL.'

}
function favorites(){
 const saved=read('library7.'+profile,[]),list=Array.isArray(saved)?saved:saved?.items
 if(!validItems(list))return []
 const valid=list.filter(a=>a.gym===undefined&&validExtra(a))
 return Array.isArray(saved)?valid.map(withoutShopPrice):valid
}
$('bookmark').onclick=()=>{
 const a=get();if(!a||a.gym!==undefined)return
 const list=favorites().filter(o=>o.name!==a.name)
 if(storeLocal('library7.'+profile,{items:[...list,a]}))$('saved').textContent=a.name+' · unter „Möbel hinzufügen“ gespeichert'
}
function favoritesList(q){return favorites().map((a,i)=>a.name.toLowerCase().includes(q)?'<button data-fav="'+i+'">★ '+safe(a.name)+(a.price==null?'':' · '+a.price+' €')+'</button>':'').join('')}
function useFavorite(i){
 const a=favorites()[i];if(!a||(!replace&&!canAdd()))return;delete a.seed
 change(()=>{if(replace&&get()){a.x=get().x;a.z=get().z;a.seed=get().seed;items[selected]=a}else{place(a,Math.max(0,zone));selected=items.push(a)-1}three=false;v=1})
 $('picker').close()
}
$('ruler').onclick=()=>{measuring=!measuring;mark=[];three=false;v=1;refresh()}
function overlays(){
 let result=''
 const a=erg()
 if(rowerHere()&&a.assembled){
  const [x,z,b,d]=footprint({...a,w:122,d:274})
  result+=rectSvg(x,z,b,d,'#86ddbc33',0,'id="clearance" stroke="#126451" stroke-dasharray="6 4" stroke-width="2"')
 }
 if(mark.length){
  const [[x,y],[u,b]=[x,y]]=mark
  const approximate=mark.some(([u,v])=>inside(u,v,wetAreas)||outside&&inside(u,v,[outside.bounds])&&(!inside(u,v,roomParts)||inside(u,v,outside.deck)))
  const cm=Math.hypot(u-x,b-y)/px
  const label=approximate?'ca. '+Math.round(cm)+' cm':cm.toFixed(1).replace('.',',')+' cm'
  result+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+b+'" stroke="#bc3927" stroke-width="3"/>'
  for(const [x,y] of mark)result+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#bc3927"/>'
  if(mark.length===2){
   result+='<text x="'+(x+u)/2+'" y="'+((y+b)/2-12)+'" text-anchor="middle" fill="#a73323" stroke="white" paint-order="stroke" stroke-width="5" font-size="18">'+label+'</text>'
   $('tip').textContent='Abstand · '+label+' · Tippen für neue Messung'
  }
 }
 return '<g pointer-events="none">'+result+'</g>'
}
function overview(keepAngle=false){
 if(!keepAngle){
  pitch=gymFocus(zone) ? .75 : zones[zone]?.outdoor ? .94 : 1.04
  yaw=gymFocus(zone) ? -.54 : zones[zone]?.outdoor ? .1 : .03
  if(zones[zone]?.shower){yaw=-1.24;pitch=1.22}
 }
 v=1;three=true;mark=[];measuring=false
 const [l,t,w,h]=areaBox()
 lookX=(l+w/2-leftEdge)/px;lookZ=(t+h/2-topEdge)/px
 zoom=1;frameRoom(w/px,h/px)
 refresh()
}
function walk(n,start){resetInput();walkZoom=1
 const i=n<0?0:n;zone=i;three=true;v=2;selected=-1;mark=[];measuring=false
 const [u,b,heading]=start??zones[i].start
 x=(u-leftEdge)/px;z=(b-topEdge)/px;pitch=zones[i].lookDown??(zones[i].shower ? .32 : .21);yaw=heading
 refresh()
}
function startWalk(){
 if(v!==2&&planCamera){
  const spot=walkFromPlan(planCamera.x,planCamera.z,zone,items)
  walk(spot.room,spot.start)
 }else walk(zone)
}
$('walk').onclick=startWalk
// Only reduce resolution after a run of slow motion frames. One final
// full-quality frame restores fine detail when the input stops.
let pending=false,last=0,slowFrames=0,motionScale=1,settleTimer
function motionQuality(elapsed){
 if(elapsed>34&&elapsed<400)slowFrames++
 else slowFrames=0
 if(slowFrames>=3)motionScale=Math.min(motionScale,elapsed>65?.52:.74)
 if(motionScale===1)return
 clearTimeout(settleTimer)
 settleTimer=setTimeout(()=>{
  motionScale=1;slowFrames=0
  if(three)drawFlat()
 },200)
}
function wake(){if(v===2)requestView()}
function free(x,z){const u=x*px+leftEdge,b=z*px+topEdge
 return (inside(u,b,roomParts)||inside(u,b,passages))&&!walkBarriers.some(p=>overlap([u-4,b-4,8,8],p))}
function step(now){
 pending=false
 if(!three)return
 const duration=now-last
 const dt=Math.min(.05,duration/1000)*135;last=now
 motionQuality(duration)
 if(v!==2){drawFlat();return}
 const f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),r=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
 if(!f&&!r){drawFlat();return}
 
 const nx=x+dt*(r*C(yaw)-f*S(yaw)),nz=z-dt*(f*C(yaw)+r*S(yaw))
 if(free(nx,z))x=nx
 if(free(x,nz))z=nz
 drawFlat();wake()
}
window.onkeydown=e=>{
 if(editorKey(e))return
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
for(const id of ['finish','north','hour'])$(id).onchange=()=>{save();refresh()}
$('print').onclick=()=>{
 const scale=+$('paper').value
 const old={zone,selected,mark,planCamera}
 zone=selected=-1;mark=[];planCamera=null;floor()
 const [,,w,h]=areaBox()
 map.style.setProperty('--paperWidth',10*w/px/scale+'mm')
 map.style.setProperty('--paperHeight',10*h/px/scale+'mm')
 $('printhead').innerHTML='<h2>Wohnung · '+safe(variantName())+' · 1 : '+scale+'</h2><p>Maße aus der Vorlage geschätzt · Kontrollstrecke 1 m</p><div style="border-top:1mm solid black;width:'+1000/scale+'mm"></div>'
 window.onafterprint=()=>{zone=old.zone;selected=old.selected;mark=old.mark;planCamera=old.planCamera;refresh();window.onafterprint=null}
 window.print()
}
