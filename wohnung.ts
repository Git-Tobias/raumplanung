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
