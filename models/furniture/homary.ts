// Nominal Ø60 cm. Rounded lip, approximately 13 mm thick, shared by both views.
const trayProfile:Corner[]=[
 [.478,-.5],[.497,-.5],[.5,-.46],[.5,.46],[.497,.5],
 [.481,.5],[.478,.46],[.478,-.46],[.478,-.5]
]
function homaryTable(out:Shape[],a:Furn,index:number,lift:number){
 const {w,d,h}=a,angle=a.r*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
 const oak=parseInt(a.color.slice(1),16),honey=tint(oak,1.08),brass=0xb78a4c
 function part(u:number,v:number,lo:number,hi:number,diam:number,col:number,axis=6,twist=0,kind?:TextureKind){
  const x=a.x+px*(u*w*c-v*d*s),z=a.z+px*(u*w*s+v*d*c)
  out.push(shape(index,x,z,lift+(lo+hi)*h/2,diam*w,diam*d,(hi-lo)*h,col,-angle+twist,axis,kind))
 }
 // Three dowelled legs, dark felt glides and radial braces meeting at a brass hub.
 for(let j=0;j<3;j++){
  const t=-Math.PI/2+j*2*Math.PI/3,u=.442*Math.cos(t),v=.442*Math.sin(t)
  part(u,v,0,.009,.046,0x47413a)
  part(u,v,.009,.532,.05,oak,6,0,'oak')
  part(u,v,.475,.5,.062,tint(oak,.83))
  const length=Math.hypot(u*w,v*d)
  const strut=shape(index,a.x+px*(u*w*c-v*d*s)/2,a.z+px*(u*w*s+v*d*c)/2,
    lift+h*.195,w*.013,d*.013,length,brass,-angle-Math.atan2(v*d,u*w),0)
  out.push(strut)
  part(u*1.05,v*1.05,.184,.206,.009,tint(oak,.7),3)
  part(u*.95,v*.95,.532,.54,.017,0x908679)
 }
 part(0,0,.169,.221,.039,brass)
 part(0,0,.22,.224,.029,0xdfb774)
 // Recessed floor, cylindrical shell and the eccentric bearing under the knob.
 part(0,0,.493,.528,.995,tint(oak,.8),10,0,'oak')
 part(0,0,.528,.532,.957,tint(oak,.94),10,0,'oak')
 part(0,0,.519,.79,1,oak,9,0,'oak')
 part(trayPivot,0,.532,.799,.053,tint(oak,.86),6,0,'oak')
 part(trayPivot,0,.783,.801,.061,brass)
 const p=trayOffset(a)
 part(p.x,p.z,.795,.83,1,honey,10,p.turn,'oak')
 part(p.x,p.z,.83,.914,1,oak,9,p.turn,'oak')
 part(p.x,p.z,.83,.833,.956,tint(oak,1.18),10,p.turn,'oak')
 part(trayPivot,0,.833,.993,.055,oak,6,0,'oak')
 part(trayPivot,0,.993,1,.052,honey,6,0,'oak')
}
