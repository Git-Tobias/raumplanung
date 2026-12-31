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
