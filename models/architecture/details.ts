// Fixed interior elements in plan units. Heights and local offsets in cm.
function photoDetails(out:Shape[],survey:Interior,high:boolean){
 const paint=0xf5f2ec,pvc=0xfaf9f6,iron=0x302e2c
 const part=(x:number,z:number,y:number,w:number,d:number,h:number,c:number,kind?:TextureKind,axis=-1)=>
  out.push(shape(-1,x,z,y,w,d,h,c,0,axis,kind))
 const [bx,bz,bw,bd]=survey.beam
 const centre=bz+bd/2,beamTop=H-1,beamBottom=beamTop-28
 // Flanges, recessed web, end plates, stiffeners and the exposed column
 // on the face of the short masonry return. Keep the clear width unchanged.
 if(high){
  for(const y of [beamTop-.75,beamBottom+.75])
   part(bx+bw/2,centre,y,bw/px,bd/px,1.5,iron,'steel')
  part(bx+bw/2,centre,beamTop-14,bw/px,1.1,25,0x353330,'steel')
  for(const sign of [-1,1]){
   const end=bx+bw/2+sign*(bw/2-.7*px)
   part(end,centre,beamTop-14,1.4,bd/px,25,iron,'steel')
   part(end-sign*7*px,centre,beamBottom-1,16,bd/px+2,2,iron,'steel')
   for(const dz of [-5,5])part(end-sign*10*px,centre+dz*px,beamBottom-2.5,1.9,1.9,1,0x67625c,'steel',6)
  }
 }
 const post=high?beamBottom-2:44
 part(bx+.7,centre,post/2,1.65,12,post,iron,'steel')
 for(const q of [-1,1])part(bx+.74,centre+q*5.7*px,post/2,1.55,1.1,post,0x252422,'steel')
 // Open kitchen reveal and the slender transition between the two finishes.
 const [kx,kz,kw,kd]=survey.kitchenOpening
 part(kx,kz+kd/2,.12,1.4,kd/px,.24,0x94897c)
 if(high){
  part(kx+kw/2,kz+kd/2,(H+226)/2,kw/px,kd/px,H-226,paint,'paint')
  const [x,z,w,d]=survey.backPanel
  const mx=x+w/2,mz=z+d/2
  part(mx,mz,123,w/px,d/px,64,0xc0d4ce,'splash')
  for(const side of [-1,1]){
   part(mx,mz+side*(d/2-.45),123,1.6,1,64,0x82958d)
   part(mx,mz,123+side*31.6,1.6,d/px,.8,0xb0bab3)
  }
  // Slim white socket plates, recessed inserts and contact holes.
  function socket(u:number,v:number,y:number,alongX:boolean){
   function piece(offset:number,depth:number,span:number,thickness:number,h:number,c:number){
    part(u-px*(alongX?offset:depth),v-px*(alongX?depth:offset),y,alongX?span:thickness,alongX?thickness:span,h,c)
   }
   piece(0,.45,8.2,.9,8.2,pvc)
   piece(0,1,5.7,.3,5.7,0xd4d1c9)
   for(const a of [-.95,.95])piece(a,1.24,.58,.2,.58,0x484441)
  }
  for(const pos of [722,729,890])socket(x,pos,112,false)
  // Brushed rail spots, twin wall fitting and boxed window head.
  part(575,908,260,125,18,32,paint,'paint')
  part(562,792,H-2,3,118,3,0x777576,'steel')
  for(const z of [749,792,835]){
   part(562,z,H-7,3,3,9,0x5c5b5c,'steel',6)
   part(562,z,H-14,6,6,7,0x747678,'steel',6)
   part(562,z,H-19,12,12,6,0x898887,'steel',10)
   part(562,z,H-22,10,10,.5,0xfff0cf,undefined,10)
  }
  part(650,911,241,10,10,4,0x8c8984,'steel',1)
  for(const sign of [-1,1]){
   part(650+sign*5,907,240,9,9,9,0x96928c,'steel',3)
   part(650+sign*5,905,235,8,8,4,0x8a8684,'steel',10)
  }
  // Slim black wall shelf in the recess beside the freezer.
  for(const u of [564,598])for(const v of [652,673])part(u,v,160,1.5,1.5,68,0x252324)
  for(const h of [126,160,194])part(581,662.5,h,42,27,1.6,0x252324)
  for(const pos of [332,339])socket(pos,857,69,true)
 }
 for(const [x,z,w,d] of survey.radiators){
  const hor=w>d,len=Math.max(w,d)/px,depth=Math.min(w,d)/px
  const bottom=13,top=high?72:41
  function local(u:number,v:number,y:number,l:number,t:number,h:number,c:number,axis=-1){
   const mx=x+px*(hor?u:v),mz=z+px*(hor?v:u)
   // Axial primitives use h for their length before the renderer rotates them.
   if(axis===0||axis===1)part(mx,mz,y,t,t,l,c,'enamel',axis)
   else part(mx,mz,y,hor?l:t,hor?t:l,h,c,'enamel',axis)
  }
  for(const y of [bottom+3,top-3])local(len/2,depth*.46,y,len-6,4.2,5,0xd6d2cb,hor?0:1)
  const count=Math.floor((len-10)/5.8),step=(len-10)/count
  for(let i=0;i<count;i++){
   const u=4+(i+.5)*step
   local(u,depth*.52,(bottom+top)/2,step-.7,depth*.81,top-bottom,0xdddcd7)
   local(u,depth*.912,(bottom+top)/2,step-1.6,depth*.15,top-bottom-.8,pvc)
  }
  for(const u of [8,len-10]){
   local(u,depth*.41,bottom/2,2,2,bottom,0xd8d6cf,6)
   local(u,depth*.41,1,4,4,2,pvc,6)
  }
  local(len-4,depth*.51,top-5,6,3,3,0x999890,hor?0:1)
  local(len-2.5,depth*.51,top-5,5,5,5,pvc,hor?0:1)
 }
}
function fittedWindow(out:Shape[],p:Region,spec:Interior['glazing'][number],high:boolean){
 const [x,z,w,d]=p,hor=w>d,len=Math.max(w,d)/px,sign=spec.face
 const {panes,fixed}=spec,base=high?spec.sill:20,top=high?spec.head:40
 const gap=top-base,mid=(top+base)/2
 const white=0xf8f8f6,paint=0xf5f2ec,gasket=0x494945
 function rail(l:number,t:number,y:number,b:number,a:number,h:number,c:number,kind?:TextureKind){
  out.push(shape(-1,x+w/2+px*(hor?l:sign*t),z+d/2+px*(hor?sign*t:l),y,hor?b:a,hor?a:b,h,c,0,-1,kind))
 }
 // Derive the interior face from the adjoining masonry, not from frame depth.
 const adjacent=walls.find(([u,v,b,a])=>hor?
  u+b===x&&v<=z&&v+a>=z+d:v+a===z&&u<=x&&u+b>=x+w)
 const reveal=adjacent?(hor?adjacent[3]:adjacent[2])/px:20/px
 const offset=adjacent?sign*(hor?adjacent[1]+adjacent[3]/2-z-d/2:adjacent[0]+adjacent[2]/2-x-w/2)/px:0
 const face=offset+reveal/2
 rail(0,offset,base/2,len+.04,reveal,base,paint,'paint')
 rail(0,face+.7,4,len,1.4,8,white)
 rail(0,face+.8,8.3,len,1.6,.6,0xe5e2dc)
 rail(0,offset+1.6,base-1,len+2,reveal+4,2,0xd2b99e,'oak')
 rail(0,face+3.6,base-1.1,len+2,.28,1.7,0xb4967e)
 rail(0,face+1,base-2.45,len,2,.8,0xbdb6ad)
 if(high){
  rail(0,offset,(top+H)/2,len+.04,reveal,H-top,paint,'paint')
  rail(0,face+1,top+1.3,len+2,2.1,2.6,white)
  rail(0,face+.1,top+2.9,len,.6,.35,0xcac6c1)
 }
 const span=len/panes,bar=high?5.8:2.5
 for(const y of [base+bar/2,top-bar/2])rail(0,0,y,len,9,bar,white)
 for(let i=0;i<=panes;i++)rail(-len/2+i*span,0,mid,bar,9,gap,white)
 for(let i=0;i<panes;i++){
  const u=(i+.5)*span-len/2,lip=high?(fixed?1.4:3.9):.7
  const innerW=span-bar-2*lip,innerH=gap-2*(bar+lip)
  rail(u,0,mid,innerW,1.5,innerH,0xd8e4e6,'sash')
  for(const side of [-1,1]){
   rail(u+side*(innerW+lip)/2,1.8,mid,lip,8,gap-2*bar,0xf0f0ee)
   rail(u,1.8,mid+side*(innerH+lip)/2,innerW,8,lip,0xf0f0ee)
   rail(u+side*(innerW/2-.32),1,mid,.64,3,innerH,gasket)
   rail(u,1,mid+side*(innerH/2-.32),innerW,3,.64,gasket)
  }
  if(high&&!fixed){
   const handle=u+(i===0?1:-1)*(innerW/2+lip*.58),y=base+54
   rail(handle,6.3,y,3,1.4,7,0xdcdad4)
   rail(handle,9,y,1.9,5,1.9,white)
   rail(handle,11.4,y-5.3,1.9,2,12.3,white)
   for(const a of [-1,1])rail(2*u-handle,6,mid+a*(innerH/2-9),2.1,2.6,8,0xe6e5e0)
  }
 }
}
