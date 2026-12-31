const buildingCache=new Map<string,Shape[]>()
function building(high:boolean,finish:number,walk:boolean){
 const key=[high,finish,walk].join('/')
 const found=buildingCache.get(key)
 if(found)return found
 const out:Shape[]=[]
 const wall=0xefe9de,white=0xfffbf1,edge=0xd6cfc0,cap=0x334a4b,brass=0xb78a4c
 function block(x:number,z:number,y:number,w:number,d:number,h:number,color:number,kind?:TextureKind){
  out.push(shape(-1,x,z,y,w,d,h,color,0,-1,kind))
 }
 for(const zone of zones){
  if(zone.outdoor){roofTerrace(out,zone.outdoor,high);continue}
  if(zone.finish==='slate'||(zone.finish==='living'&&finish===0&&interior)){
   const stone=zone.finish==='slate'
   for(const p of zone.parts){
    const [x,z,w,d]=p
    if(sharedGymSill(p))block(x+w/2,z+d/2,-3,w/px,d/px,6,floorTones[0],'oak')
    else block(x+w/2,z+d/2,-3,w/px,d/px,6,stone?0x29282a:0xbf8f68,stone?'slate':'boards')
   }
   continue
  }
  const kind=zone.finish==='gym'?'rubber':zone.finish==='tile'?'tile':floorChoices[finish]
  const color=kind==='rubber'?0x586365:kind==='tile'?0xc2d6d7:floorTones[finish]??parseInt(zone.color.slice(1),16)
  const [ox,oz]=zone.parts[0]
  for(const [x,z,w,d] of zone.parts){
   block(x+w/2,z+d/2,-3,w/px,d/px,6,color,kind)
   if(!kind||kind==='concrete')continue
   const wood=kind==='oak'||kind==='walnut',size=wood?21:kind==='rubber'?50:37.5
   const line=wood?(kind==='oak'?0xc9a982:0x76513d):kind==='rubber'?0x39454a:0xf9fcf8
   const joint=wood?.28:.44
   const step=size*px
   for(let j=Math.floor((z-oz)/step);oz+j*step<z+d;j++){
    const row=oz+j*step,lo=Math.max(z,row),hi=Math.min(z+d,row+step)
    if(row>=z&&row>oz)block(x+w/2,row,.025,w/px,joint,.05,line)
    const length=wood?137*px:step
    const base=ox+(wood?((j%3)/3)*length:0)
    for(let u=base+Math.ceil((x-base)/length)*length;u<x+w;u+=length)
     if(u!==ox&&hi>lo)block(u,(hi+lo)/2,.025,joint,(hi-lo)/px,.05,line)
   }
  }
 }
 if(walk){
  if(interior)for(const zone of zones)if(!zone.outdoor&&zone.finish!=='gym'){
   for(const p of zone.parts)if(!sharedGymSill(p)){
    const [x,z,w,d]=p
    block(x+w/2,z+d/2,H+.35,w/px,d/px,1,0xf5f2ec,'paint')
   }
  }
  // The roof stops at the recessed living-room façade.
  const entrance=outside?.deck[1]
  if(entrance){
   const [,front]=entrance,step=entrance[0]+entrance[2]
   block((leftEdge+rightEdge)/2,(topEdge+front)/2,H+3,W,(front-topEdge)/px,6,white)
   block((step+rightEdge)/2,(front+bottomEdge)/2,H+3,(rightEdge-step)/px,(bottomEdge-front)/px,6,white)
  }else block((leftEdge+rightEdge)/2,(topEdge+bottomEdge)/2,H+3,W,D,6,white)
 }
 const height=high?H:44
 if(interior)photoDetails(out,interior,high)
 for(const [x,z,w,d] of walls){
  const u=x+w/2,v=z+d/2
  // The gym shell retains its previous colour, including the shared walls.
  const original=!interior||zones[gymZone]?.parts.some(p=>overlap(p,[x,z,w,d],-1))
  if(!original){
   block(u,v,height/2,w/px,d/px,height,0xf5f2ec,'paint')
   block(u,v,4,w/px+2.6,d/px+2.6,8,0xfaf9f6)
   block(u,v,8.28,w/px+2.8,d/px+2.8,.56,0xe5e2dc)
   block(u,v,.35,w/px+2.75,d/px+2.75,.7,0xbfb8ae)
   if(!walk)block(u,v,height-.8,w/px+.4,d/px+.4,2,high?0xf7f6f2:cap)
   continue
  }
  block(u,v,height/2,w/px,d/px,height,wall)
  block(u,v,4,w/px+2.6,d/px+2.6,8,white)
  block(u,v,8.35,w/px+2.8,d/px+2.8,.7,edge)
  block(u,v,height-.8,w/px+.4,d/px+.4,2,high?white:cap)
 }
 for(const [i,p] of windows2.entries()){
  const profile=interior?.glazing[i]
  if(profile){fittedWindow(out,p,profile,high);continue}
  const [x,z,w,d]=p
  const hor=w>d,len=Math.max(w,d)/px,thick=Math.min(w,d)/px
  const sill=high?90:20,top=high?H-24:height-4,span=top-sill
  function rail(offset:number,depth:number,y:number,length:number,width:number,h:number,c:number,kind?:TextureKind){
   block(x+w/2+px*(hor?offset:depth),z+d/2+px*(hor?depth:offset),y,hor?length:width,hor?width:length,h,c,kind)
  }
  // Match both adjacent wall ends under recessed glazing. A narrow frame
  // alone leaves an open strip between the shower tiles and the sill.
  const jamb=!hor&&walls.find(([u,v,b,t])=>v+t===z&&u<=x&&u+b>=x+w&&
   walls.some(([a,k,l])=>a===u&&l===b&&k===z+d))
  const offset=jamb?(jamb[0]+jamb[2]/2-x-w/2)/px:0
  const thickness=jamb?jamb[2]/px:thick+4
  rail(0,offset,sill/2,len,thickness,sill,wall)
  rail(0,offset,sill,len+5,thickness+8,3,white)
  rail(0,offset,sill-2,len,thickness+4,1,edge)
  if(high)rail(0,offset,H-12,len,thickness,24,wall)
  for(const y of [sill+3,top])rail(0,0,y,len,thick+2,5,white)
  const panes=Math.max(1,Math.round(len/111)),width=len/panes
  for(let i=0;i<=panes;i++){
   const off=i*width-len/2
   rail(off,0,(sill+top)/2,5,thick+2,span,white)
   if(i===panes)break
   const mid=off+width/2
   rail(mid,0,(sill+top)/2,width-5,1.5,span-5,0xb7dbe6,'glass')
   for(const q of [-1,1]){
    rail(mid+q*(width/2-3),0,(sill+top)/2,1.3,4,span-4,0x75898c)
    if(high){
     rail(off+width-7,q*6,sill+34,2,5,3,0xa9bbc0)
     rail(off+width-7,q*8,sill+29,1.8,2,12,0x626e74)
    }
   }
  }
 }
 for(const [x,z,dx,dz,u,v] of doors){
  const width=Math.hypot(dx,dz)/px,leaf=Math.hypot(u,v)/px
  const patio=!!outside&&inside(x+dx/2,z+20,outside.deck)
  const terraceFrame=patio&&!!interior
  const doorH=high?(terraceFrame?interior!.glazing[3].head:Math.min(H-12,203)):29
  // Local frame: horizontal distance from hinge along the closed or open leaf.
  function trim(open:boolean,l:number,t:number,y:number,b:number,d:number,h:number,c:number,kind?:TextureKind){
   const ang=Math.atan2(open?v:dz,open?u:dx)
   out.push(shape(-1,x+px*(Math.cos(ang)*l-Math.sin(ang)*t),z+px*(Math.sin(ang)*l+Math.cos(ang)*t),y,b,d,h,c,-ang,-1,kind))
  }
  trim(false,width/2,0,.25,width,patio?38:21,.5,patio?0xa9bbc0:0xc6ac86,patio?undefined:'oak')
  if(patio)trim(false,width/2,-10,.6,width,1,.4,0x506365)
  if(high){
   trim(false,width/2,0,(H+doorH)/2,width,terraceFrame?21/px:12,H-doorH,terraceFrame?0xf5f2ec:wall,terraceFrame?'paint':undefined)
   trim(false,width/2,0,doorH+2,width+10,16,6,white)
  }
  for(const pos of [0,width]){
   trim(false,pos,0,doorH/2,3.8,13,doorH,edge)
   for(const q of [-1,1])trim(false,pos,q*7,doorH/2,7,2.1,doorH,white)
  }
  if(patio&&(high||terraceFrame)){
   for(const l of [4,leaf-4])trim(true,l,0,doorH/2,7,5,doorH,white)
   for(const y of [6,doorH-4])trim(true,leaf/2,0,y,leaf-8,5,8,white)
   trim(true,leaf/2,0,doorH/2,leaf-14,1.7,doorH-16,terraceFrame?0xd8e4e6:0xb7dbe6,terraceFrame?'sash':'glass')
   if(terraceFrame)for(const side of [-1,1]){
    trim(true,leaf/2+side*(leaf/2-7.9),0,doorH/2,.8,2.4,doorH-17,0x514f4c)
    trim(true,leaf/2,0,doorH/2+side*(doorH/2-9),leaf-16,2.4,.8,0x514f4c)
   }
  }else trim(true,leaf/2,0,doorH/2+.5,leaf-2,4,doorH-1,0xc59865,'oak')
  for(const q of [-1,1]){
   if(!patio||(!high&&!terraceFrame))trim(true,leaf/2,q*2.15,doorH*.52,leaf-14,.5,doorH*.83,0xd4ae7e,'oak')
   trim(true,leaf-10,q*2.9,doorH*.51,4,1.8,9,0x626e74)
   trim(true,leaf-10,q*5,doorH*.52,2,5,2,terraceFrame?white:brass)
   trim(true,leaf-15,q*7,doorH*.52,12,2,2,terraceFrame?white:brass)
   trim(true,1,0,doorH*(.5+q*.34),4.6,4.6,7,0xa9bbc0)
  }
 }
 for(const shower of showers)builtInShower(out,shower,high,walk)
 buildingCache.set(key,out)
 return out
}
