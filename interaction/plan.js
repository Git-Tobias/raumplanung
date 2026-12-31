function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())}
const planPointers=new Map()
function planGesture(){
 const [a,b]=planPointers.values()
 return {mid:point({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2}),
  distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
}
function cancelPlanInput(){
 $('dock').style.height=''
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
   // A changing collision label must not move the camera under the pointer.
   $('dock').style.height=$('dock').offsetHeight+'px'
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
  $('dock').style.height=''
  if(zone>=0&&get()&&!belongsHere(get()))zone=whichRoom(get())
  if(action.old!==state()){remember(action.old);save()}
  refresh()
 }else if(!action.moved){
  if(measuring){
   const p=point(e);if(mark.length===2)mark=[]
   mark.push([p.x,p.y]);floor()
  }else if(action.i>=0){selected=action.i;refresh()}
  else if(action.room>=0&&!planCamera&&action.room!==zone)focus(action.room)
  else if(get()){selected=-1;refresh()}
 }
}
