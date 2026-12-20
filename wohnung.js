const $=id=>document.getElementById(id), map=$('map'),prefix='gym.profiles.'
const pi=Math.PI,C=Math.cos,S=Math.sin, W=892/px,D=816/px,H=290
let profile=0,items=[],selected=-1,zone=-1,undo=[],grab=null,three=false,replace=false,mem=[null,null],gpu=null,dirty=true,yaw=.03,pitch=1.04,zoom=1.52,keys={}
const get=()=>items[selected], state=()=>JSON.stringify({items,walls,windows2,doors,light:lightState()}),safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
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
 profile=i;selected=-1;undo=[];grab=null;mark=[];part=-1
 variant=n??read('last7.'+i,0)
 if(!versions().some(v=>v.id===variant))variant=versions()[0].id
 const key=slotKey(),p=mem[key]?JSON.parse(mem[key]):read(key,null)
 if(checkPlan(p))applyState(p)
 else applyState(initialPlan(variant===1?1:i))

 storeLocal('last7.'+i,variant)
 $('saved').textContent=names[i]+' · '+variantName()+' · automatisch lokal gespeichert'
 refresh();resumeCloud()
}
function remember(previous=state()){undo.push(previous);if(undo.length>50)undo.shift()}
function change(fn){remember();fn();save();refresh()}
function areaBox(){
 if(zone<0)return [123,99,934,860]
 const p=zones[zone].parts,x=Math.min(...p.map(r=>r[0])),z=Math.min(...p.map(r=>r[1]))
 return [x-27,z-27,Math.max(...p.map(r=>r[0]+r[2]))-x+54,Math.max(...p.map(r=>r[1]+r[3]))-z+54]
}
function option(value,text){return '<option value="'+value+'">'+safe(text)+'</option>'}
function focus(n){measuring=false;zone=n;selected=-1;three=false;v=1;part=-1;mark=[];refresh()}
function rectSvg(x,z,w,d,color,rx=0,more=''){return '<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+d+'" rx="'+rx+'" fill="'+color+'" '+more+'/>'}
function symbol(a,i){
 const w=a.w*px,d=a.d*px,k=catalog[a.k][1],tone=a.gym===8?'#141414':a.color
 let out=rectSvg(0,0,w,d,tone,Math.min(5,w/5,d/5),'stroke="#344a49" stroke-width="1.3"')
 const patch=(x,y,b,h,c='#ffffff99',r=3)=>out+=rectSvg(x*w,y*d,b*w,h*d,c,r)
 if(k==='bed'){patch(.04,.04,.43,.19);patch(.53,.04,.43,.19);patch(.03,.28,.94,.68,'#ffffff50')}
 if(k==='sofa'){patch(.04,.05,.92,.19,'#00000022');for(let j=0;j<3;j++)patch(.09+j*.28,.26,.255,.68,'#ffffff55')}
 if(k==='chair')patch(.04,.04,.92,.21,'#00000033')
 if(k==='tv')patch(.08,.38,.84,.16,'#183033')
 if(k==='cab'||k==='fridge'){patch(.48,.04,.012,.9,'#00000044');patch(.39,.8,.2,.05,'#00000055')}
 if(k==='shelf')for(let j=1;j<4;j++)patch(.25*j,.05,.025,.9,'#00000033')
 if(k==='sink'||k==='wc'||k==='washer')patch(.13,.16,.74,.68,'#f3fcff',10)
 if(k==='hob')for(let x of [.1,.58])for(let y of [.1,.58])patch(x,y,.32,.32,'#223538',9)
 if(k==='plant'||k==='lamp')patch(.08,.08,.84,.84,'#ffffff55',50)
 if(a.gym!==undefined){
  const short=['Rack','Bank','Echo','Zwift','RowErg','14 KB','Ablage','Hop-Sport','Lüfter','5 KB'][a.gym]
  const g=a.gym,ink='#233138',metal='#8a9da6',gold='#e9ae42'
  out=rectSvg(0,0,w,d,'#30505a12',4,'stroke="#43595c66" stroke-dasharray="3 2"')
  if(g===0){
   for(const x of [.02,.92])patch(x,0,.06,1,ink)
   for(const y of [.05,.88])patch(.06,y,.88,.04,metal)
   patch((1-220/a.w)/2,.29,220/a.w,.04,gold)
   for(const x of [-.5,.5])patch(.5+(x*182-19)/a.w,.28,38/a.w,.06,metal)
  }else if(g===1){
   patch(.08,.07,.84,.05,metal);patch(.23,.89,.54,.05,metal)
   patch(.26,0,.48,.67,ink);patch(.29,.69,.42,.3,ink)
  }else if(g===2||g===3){
   const bike=g===2?ink:'#f7f6ec'
   for(const y of [.1,.91])patch(.05,y,.9,.05,ink)
   patch(.36,g===2?.01:.74,.28,g===2?.46:.26,ink,10)
   patch(.44,.12,.12,.83,bike);patch(.14,.28,.72,.045,ink)
   for(const x of [.1,.8])patch(x,.22,.1,.18,ink)
   patch(.31,.71,.38,.16,ink,8);patch(.44,.69,.12,.06,g===2?metal:'#f06524')
  }else if(g===4){
   patch(.01,.06,.98,.05,ink);patch(.32,0,.36,a.assembled?.21:.55,ink,7)
   patch(.43,.17,.14,.8,metal);patch(.2,.93,.6,.05,ink)
   patch(.26,a.assembled?.45:.74,.48,.12,ink)
   patch(.14,a.assembled?.26:.64,.72,.035,ink)
  }else if(g===5||g===9){
   const cols=g===5?7:(a.w<100||erg().assembled?3:5),count=g===5?14:5,rows=Math.ceil(count/cols)
   const r=.43*Math.min(w/cols,d/rows)
   for(let j=0;j<count;j++){
    const row=Math.floor(j/cols),num=Math.min(cols,count-row*cols)
    const x=w*(.5+(j%cols-(num-1)/2)/cols),y=d*(row+.5)/rows
    out+=rectSvg(x-r,y-r,2*r,2*r,g===5&&j<3?[metal,'#457bc1','#c3403b'][j]:ink,r)+rectSvg(x-r*.85,y-1,r*1.7,2,metal,1)
   }
  }else if(g===6){
   patch(.04,.04,.92,.92,metal)
   for(let j=0;j<7;j++)patch(.06+j*.13,.14,.11,.72,ink)
  }else if(g===7){
   for(const x of [.18,.77])patch(x,0,.05,1,ink)
   patch(0,.39,1,.08,ink);patch(.32,.33,.36,.15,'#cb3342');patch(.23,.64,.54,.29,ink)
  }else if(g===8){
   patch(.04,.12,.92,.68,tone,9);patch(0,.79,1,.12,tone)
   for(let j=1;j<10;j++)patch(j*.09+.04,.18,.018,.55,'#455156')
  }
  const label=Math.min(w,short.length*6+8),labelX=g===0?w*.14:w/2,labelY=g===7?d*.76:d/2
  out+=rectSvg(labelX-label/2,labelY-7,label,14,'#142229ea',5)
  out+='<text x="'+labelX+'" y="'+(labelY+3)+'" font-size="'+Math.min(11,w/short.length*1.6)+'" font-weight="600" text-anchor="middle" fill="white">'+short+'</text>'
 }
 if(i===selected)out+=rectSvg(-3,-3,w+6,d+6,'none',5,'stroke="#007c62" stroke-width="3" vector-effect="non-scaling-stroke"')
 return '<g data-i="'+i+'" transform="translate('+a.x+' '+a.z+') rotate('+90*a.r+') translate('+(-w/2)+' '+(-d/2)+')"><title>'+safe(a.name)+'</title>'+out+'</g>'
}
function floor(){
 map.setAttribute('viewBox',areaBox().join(' '))
 let html=''
 zones.forEach((r,i)=>{
  html+='<g data-zone="'+i+'">'+r.parts.map(p=>rectSvg(...p,r.color)).join('')+'</g>'
 })
 for(const p of walls)html+=rectSvg(...p,'#254040')
 for(const p of windows2)html+=rectSvg(...p,'#7abeca',1,'stroke="#287e93" stroke-width="1"')
 for(const [x,y,a,b,c,d] of doors)html+='<path d="M'+x+' '+y+' l'+c+' '+d+' Q'+(x+c+a*.2)+' '+(y+d+b*.2)+' '+(x+c*.72+a*.72)+' '+(y+d*.72+b*.72)+' Q'+(x+a+c*.23)+' '+(y+b+d*.23)+' '+(x+a)+' '+(y+b)+'" stroke="#69847c" stroke-width="1.6" fill="none" pointer-events="none"/>'
 zones.forEach((r,i)=>{
  if(i===1&&items.some(a=>a.gym!==undefined&&!a.off))return
  const [x,y]=r.label
  html+='<text x="'+x+'" y="'+y+'" font-size="'+(i===4?15:19)+'" font-weight="600" fill="#435b57" text-anchor="middle">'+r.name+'<tspan x="'+x+'" dy="18" font-size="14">'+r.area+' m²</tspan></text>'
 })
 const ids=items.map((_,i)=>i).filter(i=>!items[i].off)
 ids.sort((i,j)=>(items[i].k===32?-1:0)-(items[j].k===32?-1:0))
 for(const i of ids)if(i!==selected)html+=symbol(items[i],i)
 if(get()&&!get().off)html+=symbol(get(),selected)
 map.innerHTML=html+overlays()
}
function warnings(){
 const a=get();if(!a)return gymIssues()
 const r=footprint(a),out=[]
 if(walls.some(p=>overlap(p,r))||whichRoom(a)<0)out.push('Wand oder Raumgrenze')
 if(doors.some(([x,z,b,d,u,v])=>overlap([x+Math.min(0,b,u),z+Math.min(0,d,v),Math.abs(b+u),Math.abs(d+v)],r)))out.push('Türbereich prüfen')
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
  for(const [id,val] of Object.entries({label:a.name,b:a.w,t:a.d,h:a.h,color:a.gym===8?'#141414':a.color,cx:Math.round((a.x-144)/px),cy:Math.round((a.z-121)/px),move:whichRoom(a),price:a.price??'',product:a.product||''}))$(id).value=val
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
   if(items.some(o=>o!==a&&!o.off&&overlap(r,footprint(o)))||walls.some(o=>overlap(r,o)))continue
   a.x=u;a.z=y;return
  }
 }
 const [x,z,w,h]=parts[0];a.x=x+w/2;a.z=z+h/2
}
function choose(k){
 const n=zone>=0?zone:Math.max(0,suggestions.findIndex(ns=>ns.includes(k)))
 change(()=>{
  if(replace&&get()){
   const a=get();if(a.gym!==undefined)return;items[selected]={...makeItem(k,a.x,a.z),r:a.r,w:a.w,d:a.d}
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
 if(measuring){const p=point(e);if(mark.length===2)mark=[];mark.push([p.x,p.y]);floor();return}
 part=-1
 const g=e.target.closest('[data-i]')
 if(!g){const target=e.target.closest('[data-zone]');if(target)focus(+target.dataset.zone);return}
 const p=point(e);selected=+g.dataset.i
 grab={dx:get().x-p.x,dy:get().z-p.y,old:state(),x:e.clientX,y:e.clientY}
 map.setPointerCapture(e.pointerId);refresh()
}
map.onpointermove=e=>{
 if(!grab||!get()||Math.hypot(grab.x-e.clientX,grab.y-e.clientY)<3)return
 const p=point(e),step=px*+$('snap').value
 get().x=Math.max(144,Math.min(1036,144+Math.round((p.x+grab.dx-144)/step)*step))
 get().z=Math.max(121,Math.min(937,121+Math.round((p.y+grab.dy-121)/step)*step))
 if($('magnet').checked)snapItem(get(),items,step)
 floor();$('warning').textContent=warnings()
}
map.onlostpointercapture=map.onpointercancel=map.onpointerup=()=>{
 if(!grab)return
 if(grab.old!==state()){remember(grab.old);save()}
 grab=null;refresh()
}

const c=$('soft'),ctx=c.getContext('2d')
let v=1,x=0,z=0,lookX=W/2,lookZ=D/2+14
let triangles=[],origin=null
function drawFlat(){
 const width=stage.clientWidth,height=stage.clientHeight
 if(!three||!width||!height)return
 if(dirty){
  const shapes=apartmentGraph(items,$('high').checked||v===2,$('finish').selectedIndex,v===2)
  if(gpu){
   const A=items.filter(a=>!a.off&&a.k!==32).map(a=>({...a,x:(a.x-144)/px,z:(a.z-121)/px}))
   try{gpu.update(shapes,{A,W,D,light:lightState()})}catch{gpu.dispose();gpu=null}
  }
  if(!gpu){
   triangles=[]
   for(const s of shapes){
    origin={x:s.x*100,y:s.y*100,z:s.z*100,r:-s.angle*2/pi,roll:s.roll,tilt:s.axis===2?pi/2:s.tilt}
    if(s.axis>=3)curvedPart(s)
    else if(s.axis<0)B(0,s.y*100,0,s.w*100,s.h*100,s.d*100,s.surface.color)
    else wheel(0,s.y*100,0,s.w*50,s.h*100,s.surface.color,s.axis)
   }
   origin=null
  }
  dirty=false
 }
 c.hidden=!!gpu;$('gl').hidden=!gpu
 if(gpu){
  try{gpu.draw({w:width,h:height,walk:v===2,x,z,yaw,pitch,zoom:zoom*.76,walkZoom,W,D,lookX,lookZ})}
  catch{gpu.dispose();gpu=null;dirty=true;drawFlat()}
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
 else{pitch=zone===1?.75:1.04;yaw=zone===1?-.54:.03;overview()}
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
async function loadView(){
 if(!window.WebGL2RenderingContext)return
 try{
  const [T,{RoundedBoxGeometry}]=await Promise.all([import('three'),import('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/geometries/RoundedBoxGeometry.js')])
  gpu=createView(T,RoundedBoxGeometry,$('gl'));dirty=true;if(three)drawFlat();updateControls()
 }catch{gpu=null;dirty=true;if(three)drawFlat()}
}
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
$('copy').onclick=()=>change(()=>{const a={...get()};place(a,Math.max(0,whichRoom(a)));selected=items.push(a)-1})
$('remove').onclick=()=>change(()=>{get().off=true;selected=-1;$('bin').open=true})
$('removed').onclick=e=>{
 const el=e.target.closest('[data-restore]');if(!el)return
 change(()=>{selected=+el.dataset.restore;get().off=false;zone=whichRoom(get());three=false})
}
$('undo').onclick=()=>{if(undo.length){applyState(JSON.parse(undo.pop()));selected=-1;part=-1;save();refresh()}}
$('reset').onclick=()=>{if(confirm('Möblierung für '+names[profile]+' zurücksetzen?'))change(()=>{applyState(initialPlan(-1));selected=zone=-1;part=-1})}
for(const [id,key] of Object.entries({b:'w',t:'d',h:'h',label:'name',color:'color',price:'price',product:'product',cx:'x',cy:'z'})){
 $(id).onchange=e=>{
  const val=e.target.value.trim()
  if(!get()||(!val&&!['price','product'].includes(id))){refresh();return}
  const a={...get(),[key]:id==='label'||id==='color'||id==='product'?val:id==='cx'?144+px*Number(val):id==='cy'?121+px*Number(val):Number(val)}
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
 const f=e.target.files[0],p=profile;e.target.value='';if(!f)return
 let raw
 try{if(f.size<500000)raw=JSON.parse(await f.text())}catch{}
 if(Array.isArray(raw)&&validItems(raw))raw=initialPlan(-1,raw)
 if(!checkPlan(raw))return alert('Keine gültige Wohnungsdatei.')
 if(profile===p&&confirm('Wohnung von '+names[p]+' ersetzen?'))change(()=>{applyState(raw);selected=zone=-1;part=-1})
}
