function onTop(a:Furn,b:Furn){
 if(!portable(a)||b.off||!models[b.k].top)return false
 if(models[b.k].top==='tray'&&b.trayOpen)return false
 if(models[b.k].top==='circle'||models[b.k].top==='tray'){
  const radius=(Math.min(b.w,b.d)-(models[b.k].edgeCm??0)-Math.max(a.w,a.d))/2
  return Math.hypot(a.x-b.x,a.z-b.z)<=px*radius
 }
 return covers([footprint(b)],footprint(a))
}
function lightHeight(a:Furn,list:Furn[],rugs:Furn[]){
 const base=list.find(b=>onTop(a,b))
 if(!base)return supportHeight(a,rugs)
 return supportHeight(base,rugs)+base.h*(models[base.k].topRatio??1)
}
function separated(a:Furn,b:Furn){
 if(a.k===nineMoods&&b.k!==nineMoods)return b.h<=(a.mount??112)
 if(b.k===nineMoods&&a.k!==nineMoods)return a.h<=(b.mount??112)
 return onTop(a,b)||onTop(b,a)
}
function carryLamps(old:Furn,next:Furn,list:Furn[]){
 const t=(next.r-old.r)*Math.PI/2,c=Math.cos(t),s=Math.sin(t)
 for(const lamp of list)if(!lamp.off&&onTop(lamp,old)){
  const x=lamp.x-old.x,z=lamp.z-old.z
  lamp.x=next.x+c*x-s*z;lamp.z=next.z+s*x+c*z
  lamp.r=(lamp.r+next.r-old.r+4)%4
 }
}
const trayPivot=.44
// The pivot and opening angle are estimated from the open and closed views.
// The frame remains stationary. Offsets are fractions of the local diameter.
function trayOffset(a:Furn){
 const turn=a.trayOpen?Math.PI/3:0
 return {x:trayPivot*(1-Math.cos(turn)),z:trayPivot*Math.sin(turn),turn}
}
function furnitureAreas(a:Furn):Region[]{
 const base=footprint(a)
 if(a.k!==homary||!a.trayOpen)return [base]
 const {x,z}=trayOffset(a),angle=a.r*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
 return [base,[base[0]+px*(x*a.w*c-z*a.d*s),base[1]+px*(z*a.d*c+x*a.w*s),base[2],base[3]]]
}
function supportHeight(a:Furn,rugs:Furn[]){
 const base=footprint(a)
 return rugs.reduce((h,r)=>covers([footprint(r)],base)?Math.max(h,r.h):h,0)
}
function footprint(a:Furn):Region{
 const w=(a.r%2?a.d:a.w)*px,d=(a.r%2?a.w:a.d)*px
 return [a.x-w/2,a.z-d/2,w,d]
}
function inside(x:number,z:number,parts:Region[]){return parts.some(([u,v,w,d])=>x>=u&&x<=u+w&&z>=v&&z<=v+d)}
function whichRoom(a:Furn){return zoneAt(a.x,a.z)}
function overlap(a:Region,b:Region,pad=.7){return a[0]+pad<b[0]+b[2]&&b[0]+pad<a[0]+a[2]&&a[1]+pad<b[1]+b[3]&&b[1]+pad<a[1]+a[3]}
function snapItem(a:Furn,list:Furn[]){
 const candidates=placementBarriers.concat(list.filter(b=>b!==a&&!b.off&&!isRug(b)&&!isRug(a)&&!separated(a,b)).flatMap(furnitureAreas))
 const [x,z,w,d]=footprint(a)
 const near=(l:number,s:number,lo:number,span:number,axis:number)=>{
  let best=7*px,delta=0
  function consider(n:number){if(Math.abs(n)<best){best=Math.abs(n);delta=n}}
  for(const p of candidates){
   if(lo+span<p[1-axis]||lo>p[1-axis]+p[3-axis])continue
   consider(p[axis]+p[axis+2]-l);consider(p[axis]-l-s)
  }
  return delta
 }
 a.x+=near(x,w,z,d,0);a.z+=near(z,d,x,w,1)
}
