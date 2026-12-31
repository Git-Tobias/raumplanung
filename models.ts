// Plan coordinates for the centre, centimetres for lengths, metres in the scene.
// The same shape list drives WebGL and the offline renderer.
function shape(device:number,x:number,z:number,y:number,w:number,d:number,h:number,color:number,
               angle=0,axis=-1,mapKind?:TextureKind,tilt=0,roll=0):Shape{
 const metal=mapKind==='brushed'||mapKind==='steel'||color===0xa9bbc0||color===0xb78a4c||color===0x626e74
 const glossy=mapKind==='splash'||mapKind==='sash'||color===0xf6f8f6||color===0x233541||mapKind==='glass'||mapKind==='clearGlass'
 return {device,x:(x-leftEdge)/px/100,z:(z-topEdge)/px/100,y:y/100,
  w:w/100,d:d/100,h:h/100,roll,tilt,axis,angle,
  surface:{color,mapKind,roughness:mapKind==='amber'?.16:mapKind==='opal'?.38:mapKind==='wool'||mapKind==='weave'?.98:mapKind==='steel'?.52:mapKind==='boards'?.65:mapKind==='slate'?.77:mapKind==='paint'?.94:mapKind==='enamel'?.39:metal?.32:glossy?.24:mapKind==='fabric'?.9:.7,metalness:metal?.68:.035}}
}
const floorChoices:TextureKind[]=['oak','walnut','concrete']
const floorTones=[0xe3c39b,0x966347,0xc0c1ba]
// Fixed roof fabric is independent of removable furniture. The outline includes
// a single triangular corner and the step in the gravel bed visible in both photos.
function roofTerrace(out:Shape[],t:Terrace,high:boolean){
 const steel=0x344348,cap=0x657376,stone=0xafb3b0
 function box(x:number,z:number,y:number,w:number,d:number,h:number,col:number,kind?:TextureKind,angle=0,axis=-1){
  out.push(shape(-1,x,z,y,w,d,h,col,angle,axis,kind))
 }
 function segment(a:Corner,b:Corner,y:number,depth:number,h:number,color:number){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  box((a[0]+b[0])/2,(a[1]+b[1])/2,y,Math.hypot(dx,dz)/px,depth,h,color,undefined,-Math.atan2(dz,dx))
 }
 const [cx,cz,cw,cd]=t.corner
 box(cx+cw/2,cz+cd/2,-13,cw/px,cd/px,18,stone,'gravel',0,8)
 let seed=2981
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const [x,z,w,d] of t.gravel){
  box(x+w/2,z+d/2,-13,w/px,d/px,18,stone,'gravel')
  for(let i=0;i<w*d/(px*px*1230);i++){
   const k=rnd()
   box(x+3+rnd()*(w-6),z+3+rnd()*(d-6),-3.85,3+k*3,2+k*2,1.05,k<.4?0x848988:0xd9d8d1,undefined,rnd()*Math.PI)
  }
 }
 for(const [x,z,w,d] of t.deck){
  box(x+w/2,z+d/2,-11,w/px,d/px,19,0x684d40)
  const n=Math.max(1,Math.round(d/px/t.board)),step=d/n
  for(let j=0;j<n;j++){
   const Z=z+(j+.5)*step
   const c=[0xbd8b64,0xc79973,0xb98763,0xc28f68,0xbb8864][j%5]
   const len=330*px
   for(let p=x-(j%3)*len/3;p<x+w-.1;p+=len){
    const l=Math.max(p,x),r=Math.min(p+len,x+w)
    if(r-l>1)box((r+l)/2,Z,-.81,(r-l)/px-.34,step/px-.42,1.62,c,'oak')
   }
  }
 }
 for(let i=1;i<t.edge.length;i++){
  const a=t.edge[i-1],b=t.edge[i]
  segment(a,b,-7,11,30,steel)
  segment(a,b,9,13,2.4,cap)
 }
 for(let i=1;i<t.rail.length;i++){
  const a=t.rail[i-1],b=t.rail[i]
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])/px
  const n=Math.ceil(length/119),h=high?t.railHeight:32
  segment(a,b,h-2,5,4,steel)
  segment(a,b,h+.2,4.7,.6,cap)
  segment(a,b,10,3,3,steel)
  for(let j=0;j<=n;j++){
   if(j===0&&i!==1)continue
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n
   box(x,z,h/2,4,4,h,steel)
   box(x,z,1.2,9,9,2.4,cap)
  }
  if(high)for(let k=1;k<5;k++)segment(a,b,10+(h-12)*k/5,1.25,1.25,cap)
 }
 for(const [x,z,size,h] of t.plants){
  box(x,z,-3,size*.82,size*.82,3,0x646c5e,undefined,0,2)
  box(x,z,h*.23,4,4,h*.58,0x615035)
  for(let j=0;j<8;j++){
   const a=j*2.4,r=size*px*(j===7?0:.215)
   const leaf=[0x476953,0x658153,0x345c47,0x74905e][j%4]
   const y=j===7?h*.76:h*(.33+.038*j)
   box(x+Math.cos(a)*r,z+Math.sin(a)*r,y,size*.56,size*.46,h*.48,leaf,undefined,a,3)
  }
 }
}

// Centimetres from the left corner of the entrance to the shower. The bathroom
// tiles run continuously underneath. Only the linear drain breaks the surface.
function builtInShower(out:Shape[],layout:ShowerLayout,high:boolean,walk:boolean){
 const {x,z,front,depth,width,door,height,hinge,split,drain,head}=layout
 const chrome=0xa9bbc0,brushed=0x75888c,bright=0xe6eeee,ink=0x384950,edge=0x71acb4
 const h=high?height:44
 function part(u:number,v:number,y:number,w:number,d:number,t:number,c:number,axis=-1,kind?:TextureKind,tilt=0,roll=0){
  out.push(shape(-1,x+px*u,z+px*v,y,w,d,t,c,0,axis,kind,tilt,roll))
 }
 // A slotted stainless channel. No plinth, curb or raised shower tray.
 const length=width*.56
 part(drain,width/2,.08,6,length,.06,brushed)
 part(drain,width/2,.13,5.3,length-.8,.05,ink)
 part(drain,width/2,.17,3.8,length-2,.04,chrome)
 for(let j=-5;j<=5;j++)part(drain,width/2+j*length/12,.205,1.3,3.8,.035,ink)
 // Continuous left pane, wall channel, bottom clips and polished edges.
 part(front,split/2,h/2,.9,split-.6,h-1,0xace2e9,-1,'clearGlass')
 part(front,1.25,h/2,2.4,2.5,h,chrome)
 part(front,split-.4,h/2,1.05,.55,h,edge)
 part(front,split/2,h-.35,1.08,split,.7,edge)
 part(front,split/2,.55,1.1,split,1,brushed)
 for(const i of [.16,.84])part(front,split*i,1.85,3.1,4.6,3.7,chrome)
 // The right glass leaf opens into the shower along the bedroom wall.
 // In the cutaway and walkthrough the leaf matches the opening arc in plan.
 const open=walk||!high
 function leaf(l:number,offset:number,y:number,w:number,d:number,t:number,c:number,kind?:TextureKind){
  if(open)part(front+l,hinge+offset,y,w,d,t,c,-1,kind)
  else part(front+offset,hinge-l,y,d,w,t,c,-1,kind)
 }
 leaf(door/2,0,h/2+.5,door-1,.85,h-2,0xb6e5ec,'clearGlass')
 for(const v of [1.1,h-.5])leaf(door/2,0,v,door-.4,1.15,.85,edge)
 for(const u of [.55,door-.55])leaf(u,0,h/2,.6,1.05,h-1,edge)
 for(const y of [h*.17,h*.83]){
  part(front,hinge+2.5,y,3.5,5,7,brushed)
  part(front,hinge,y,2.6,2.6,7.6,chrome,2)
  leaf(2.6,0,y,5,2.4,6,chrome)
  leaf(3,0,y,1,2.6,1,ink)
 }
 const grip=high?104:25
 for(const sign of [-1,1]){
  for(const y of [grip-9,grip+9])leaf(door-7,1.8*sign,y,2.1,3.5,2.15,chrome)
  leaf(door-7,3.1*sign,grip,1.9,1.7,21,brushed)
  leaf(door-7.35,3.9*sign,grip,.55,.3,20,bright)
 }
 if(!high)return
 // Shower riser, thermostatic mixer and rain head on the solid left wall.
 for(const y of [111,198]){
  part(head,1,y,5,5,2,brushed,1)
  part(head,4,y,2.5,2.5,6,chrome,1)
 }
 part(head,7,161,2.6,2.6,111,chrome,2)
 part(head,23,216,2.6,2.6,34,chrome,1)
 part(head,39,212.5,2.7,2.7,8,brushed,2)
 part(head,39,208.3,23,23,1.8,chrome,2)
 part(head,39,207.3,21.5,21.5,.4,ink,2)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  part(head+8*Math.cos(a),39+8*Math.sin(a),207,.85,.85,.4,bright,2)
 }
 part(head,7,106,4.5,4.5,29,chrome,0)
 for(const sign of [-1,1]){
  part(head+sign*7.5,3.5,106,4,4,7,brushed,1)
  part(head+sign*12,7,106,5,5,5,brushed,0)
  part(head+sign*9.5,7,106,5.05,5.05,.65,sign<0?0x688dbc:0xbb6558,0)
 }
 // Handset on a slider and a flexible hose, connected segment by segment.
 part(head-4,7,154,10,3.8,4,brushed)
 part(head-9,7,157,2.5,2.5,19,chrome,2)
 part(head-9,7,169,9,9,3,chrome,1)
 part(head-9,8.6,169,7.7,7.7,.45,ink,1)
 let u=head+4,y=104
 for(let j=1;j<=16;j++){
  const a=j/16,next=head+4-13*a+7*Math.sin(2*a*Math.PI),v=104+44*a-66*Math.sin(a*Math.PI)
  part((u+next)/2,7,(y+v)/2,1.45,1.45,Math.hypot(next-u,v-y)+.2,brushed,6,undefined,0,-Math.atan2(next-u,v-y))
  u=next;y=v
 }
}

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

function tint(c:number,f:number){
 return [16,8,0].reduce((n,k)=>n|(Math.min(255,Math.round(((c>>k)&255)*f))<<k),0)
}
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
// Westwing's dimension sheet gives the seat (180 × 72, top 45), 29 cm
// armrests (top 58) and 4 cm feet. Section curves, 17 cm recess, fabric
// colour, joining hardware and foot positions are estimates from product views.
// Each row gives height, side inset, back inset, front inset and corner radius.
const melvaSections:Record<number,{w:number,d:number,h:number,rows:number[][]}>={
 11:{w:118.25,d:72,h:41,rows:[
  [0,2,2,2,4],[.6,.7,.8,.8,4],[2.5,.2,.3,.2,4],[11,0,0,0,4.4],
  [30,0,0,0,5],[34,.35,.15,.4,5],[36.45,.95,.3,1.22,5],[36.6,1,.32,1.3,5],[36.75,1.07,.35,1.4,5],[38.4,2.4,.9,3.3,6],
  [39.6,5,2,6,6],[40.6,12,6,13,7],[41,26,15,22,6]]},
 12:{w:89.8,d:29,h:71,rows:[
  [0,2,2,2,3],[.7,.6,.7,.8,3],[3,.25,.3,.3,3],[38,.05,0,.7,3.5],
  [45,0,0,0,4],[52,0,.1,.4,4],[60,.1,.3,2.4,4],[64.85,.34,.58,4.7,4],[65,.35,.6,4.8,4],[65.15,.37,.62,4.9,4],
  [68,1,1.4,6.6,4],[69.8,2.6,3,8.6,4],[70.7,6,5,11,3],[71,16,8,14,2]]},
 13:{w:29,d:84,h:54,rows:[
  [0,1.7,1.7,1.7,3],[.6,.55,.55,.55,3],[3,.2,.2,.2,3.5],[28,0,0,0,4],
  [44,0,0,0,4.5],[47.85,.38,.28,.42,4.5],[48,.4,.3,.45,4.5],[48.15,.44,.32,.5,4.5],[51,1.6,1,1.8,4.5],
  [52.7,3.8,2.8,4,4],[53.6,7,6,8,4],[54,11,14,17,2]]}
}
// Unit meshes shared by the GPU and offline view. Keep the profile in cm
// until the last step so a thin arm and a wide seat have the same soft edges.
function melvaMesh(axis:number,steps:number){
 const {w,d,h,rows}=melvaSections[axis],count=4*(steps+1)
 const vertices:number[][]=[],faces:number[][]=[]
 for(const [height,inset,back,front,r] of rows){
  const first=vertices.length
  for(let corner=0;corner<4;corner++){
   const x=(corner===0||corner===3?1:-1)*(w/2-inset-r)
   const z=corner<2?d/2-front-r:-d/2+back+r
   for(let j=0;j<=steps;j++){
    const t=(corner+j/steps)*Math.PI/2
    vertices.push([(x+r*Math.cos(t))/w,height/h-.5,(z+r*Math.sin(t))/d])
   }
  }
  if(first)for(let i=0;i<count;i++){
   const a=first+i,b=first+(i+1)%count
   faces.push([a-count,a,b,b-count])
  }
 }
 for(const top of [false,true]){
  const offset=top?vertices.length-count:0
  for(let i=1;i<count-1;i++){
   const face=[offset,offset+i,offset+i+1]
   faces.push(top?face.reverse():face)
  }
 }
 return {vertices,faces}
}
function melvaSofa(out:Shape[],a:Furn,index:number,lift:number,color:number){
 const angle=a.r*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
 const sx=a.w/238,sy=a.h/75,sz=a.d/101
 function part(x:number,z:number,y:number,w:number,d:number,h:number,col:number,axis:number){
  const u=x*sx,v=z*sz
  out.push(shape(index,a.x+px*(u*c-v*s),a.z+px*(u*s+v*c),lift+y*sy,
    w*sx,d*sz,h*sy,col,-angle,axis,axis>=11?'weave':undefined))
 }
 for(const side of [-1,1]){
  for(const [axis,x,z] of [[11,59.3,14.5],[12,45,-36],[13,104.5,-8.5]]){
   const {w,d,h}=melvaSections[axis]
   part(side*x,z,4+h/2,w,d,h,color,axis)
  }
  // Recessed underside and black plastic glides, two pairs per module.
  part(side*59.5,0,4,111,93,1.6,0x423e37,-1)
  for(const x of [5,113])for(const z of [-45,42]){
   part(side*x,z,2.15,5,5,3.7,0x292724,6)
   part(side*x,z,.15,4.5,4.5,.3,0x49443e,6)
  }
 }
 part(0,0,3.68,16,6,.45,0x555354,-1)
}
// Local millimetre details are visual estimates. Coordinates below are cm
// from the rear left, with +Z pointing out of the cabinet towards the cook.
function photoKitchen(out:Shape[],a:Furn,index:number){
 const [,,W,D,H]=catalog[a.k],angle=a.r*Math.PI/2,C=Math.cos(angle),S=Math.sin(angle)
 const sx=a.w/W,sz=a.d/D,sy=a.h/H
 const cream=parseInt(a.color.slice(1),16),trim=tint(cream,.83),steel=0xb6b6b3,edge=0x868889
 const black=0x171719,glass=0x242529,oak=0x927969,chrome=0xc6cecf
 function piece(x:number,y:number,z:number,w:number,h:number,d:number,col:number,map?:TextureKind,axis=-1,tilt=0){
  const u=(x-W/2)*sx,v=(z-D/2)*sz
  out.push(shape(index,a.x+px*(u*C-v*S),a.z+px*(u*S+v*C),y*sy,w*sx,d*sz,h*sy,col,-angle,axis,map,tilt))
 }
 function metal(x:number,y:number,z:number,w:number,h:number,d:number,c=steel){
  piece(x,y,z,w,h,d,c,w>16&&h>4?'brushed':'steel')
 }
 function handle(x:number,y:number,z:number,l:number,vertical=false){
  metal(x,y,z,vertical?1.35:l,vertical?l:1.35,1.35,chrome)
  for(const s of [-1,1])metal(x+(vertical?0:s*(l/2-2)),y+(vertical?s*(l/2-2):0),z-1.45,1.1,1.1,3,edge)
 }
 function door(x:number,w:number,lo:number,hi:number,z=56){
  piece(x+w/2,(lo+hi)/2,z-1,w-.35,hi-lo-.35,2,cream,'enamel')
 }
 function panel(x:number,y:number,z:number,w:number,h:number){
  metal(x,y,z,w,h,2,edge)
  piece(x,y,z+1.1,w-4.8,h-4.8,.6,0x9ca5a5,'frosted')
  for(const s of [-1,1]){
   metal(x+s*(w/2-1),y,z+1.18,1.9,h,.55,steel)
   metal(x,y+s*(h/2-1),z+1.18,w-3.8,1.9,.55,steel)
  }
  metal(x,y-h/2+2,z+2,w-4,1.1,1.3,chrome)
 }
 if(a.k===44){
  metal(30,99.5,29.8,59.7,197,59.6,trim)
  for(const x of [5,55])for(const z of [6,54])piece(x,1,z,4,2,4,black)
  metal(30,99,60,59.6,196,2,black)
  for(const [lo,hi] of [[2,65],[65.8,197.8]]){
   metal(30,(lo+hi)/2,62.9,60,hi-lo,4.2,cream)
   handle(5,lo===2?49:83,67,25,true)
   metal(30,hi-.22,65,58,.38,.2,chrome)
  }
  for(let i=0;i<8;i++)metal(30,3+i*.55,65,41,.25,.15,edge)
  return
 }
 const half=W/2,corner=a.k===49
 piece(half,5.5,25,W,11,48,trim,'enamel')
 piece(half,a.k===48?42:49,27,W-.15,a.k===48?62:76,54,tint(cream,.67))
 function work(x:number,z:number,w:number,d:number){
  piece(x,89,z,w,4,d,oak,'walnut')
 }
 if(a.k!==48)work(half,30,W,60)
 if(corner){
  // Open shelving at the end of the upper run, facing the doorway.
  for(const y of [155,180,205,230])piece(14,y,49,28,1.7,22,cream,'enamel')
  piece(1,192.5,49,2,76,22,trim)
  // Blind return under the window. Keep the end by the doorway closed.
  piece(W-1,49,29,2,76,58,cream,'enamel')
  for(const x of [60,122.5]){
   door(x,62.5,11,74);door(x,62.5,74,87)
   handle(x+31.25,80.5,59,20);handle(x+7,59,59,21,true)
  }
  piece(half,93,1,W,4,2,oak,'walnut')
  return
 }
 if(a.k===45){
  for(const [lo,hi] of [[11,44],[44,71],[71,87]]){
   door(0,W,lo,hi);handle(half,hi-5,59,19)
  }
  // Silver microwave with dark glazed door and twin controls.
  metal(half,103.8,22,44,25,39)
  piece(18,104,41.8,34,22,1.1,black,'enamel')
  piece(17,104,42.5,29,17,.4,0x383937,'splash')
  for(const y of [100,109])piece(39,y,43,4,2,4,chrome,'steel',1)
  for(let i=0;i<6;i++)metal(3+i*2,99,41.9,1,1,1,edge)
  // Unidentified black countertop appliance on the microwave.
  piece(half,128,21,35,23,30,0x222321,'enamel')
  piece(half,129,36,32,18,1,black)
  metal(half,135,36.8,13,.8,.7,edge)
  piece(half,193,16,W,76,32,trim)
  door(0,W,155,231,34);handle(W-5,172,37,23,true)
 }
 if(a.k===46){
  // Ceramic field, four flush rings, control dots, oven and recessed glass.
  piece(30,91.35,30,58,.7,51,black,'splash')
  for(const x of [16,44])for(const z of [17,40]){
   const n=x===16&&z===40?21:17
   piece(x,91.76,z,n,.12,n,edge,undefined,10)
   piece(x,91.84,z,n-.6,.12,n-.6,glass,undefined,10)
  }
  for(let i=0;i<6;i++)piece(25+i*2,91.8,53,.65,.15,.65,chrome)
  door(0,W,11,26)
  metal(30,56.5,55,59.7,60.5,3)
  piece(30,54,56.8,59,45,.8,black,'splash')
  piece(30,52,57.3,50,33,.3,glass,'splash')
  for(const x of [10,50])piece(x,81.5,57.3,4,2,4,edge,'steel',1)
  piece(30,81.5,56.9,18,6,.9,black)
  handle(30,73,59,53)
  metal(30,159,24,60,8,48,edge)
  metal(30,159,48,60,7.7,.8)
  metal(30,204.5,15,29,83,30,0xaaa6a0)
  metal(30,204,30.1,28.6,.35,.3,edge)
  for(const x of [6,9,12,15])metal(x,158.6,48.55,1.6,.7,.4,black)
  for(let j=0;j<7;j++)metal(40,232+j,30,6,.42,.3,0x4c4946)
  for(const x of [16,44]){
   metal(x,154.8,22,25,.5,34)
   for(let j=0;j<9;j++)metal(x,154.45,9+j*3,22,.2,.6,edge)
   piece(x,154.7,43,5,.9,5,0xfff0ce,undefined,10)
  }
 }
 if(a.k===47){
  door(0,W,11,75)
  metal(half,81,55,W-.4,11.8,2.4)
  piece(half,81,56.4,23,4,.6,black)
  for(let j=0;j<4;j++)metal(W-4-j*2,82,56.5,1.4,1.3,.5,chrome)
 }
 if(a.k===48){
  door(0,W,11,87);handle(6,70,59,21,true)
  // Open counter and cabinet recess around a brushed basin.
  work(31,6,62,12);work(31,56,62,8);work(3,32,6,40);work(53,32,18,40)
  metal(31,91.3,11,58,.6,4);metal(31,91.3,52,58,.6,4)
  metal(4,91.3,31.5,4,.6,37);metal(52,91.3,31.5,16,.6,37)
  metal(25,75,31.5,38,1,39,edge)
  for(const x of [6,44])metal(x,83,31.5,.65,16.9,38)
  for(const z of [13,50])metal(25,83,z,38,16.9,.65)
  for(let j=0;j<10;j++)metal(52,91.75,16+j*3.4,13,.4,.9,chrome)
  piece(25,75.6,26,8,.4,8,black,undefined,10)
  piece(25,75.85,26,6,.3,6,steel,'steel',10)
  piece(25,94,10,5,5,5,chrome,'steel',6)
  piece(25,106,10,2.6,21,2.6,chrome,'steel',6)
  for(let i=0;i<16;i++){
   const t=Math.PI*(i+.5)/16
   piece(25,116.5+10*Math.sin(t),20-10*Math.cos(t),2.6,2.3,2.6,chrome,'steel',6,t)
  }
  piece(25,114,30,3.2,6,3.2,chrome,'steel',6)
  metal(30,98,10,9,1.4,2)
 }
 if(a.k===47||a.k===48){
  piece(half,193,16,W,76,32,trim)
  door(0,W,191,231,34)
  panel(half,173,33,W-.5,35.6)
  
 }
}
// Profiles measured visually against the published envelopes. Lathe and
// offline tessellation use the same normalized radial and vertical axes.
const lampProfiles:Record<number,Corner[]>={
 // SETAGO: low mushroom dome with a rolled lip.
 14:[[0,-.5],[.49,-.5],[.5,-.485],[.485,-.39],[.45,-.18],[.415,.04],[.377,.21],[.33,.33],[.27,.414],[.193,.466],[.1,.494],[0,.5]],
 // VARMBLIXT: the glass curls back into an open centre.
 15:[[.19,-.5],[.31,-.5],[.39,-.45],[.449,-.35],[.486,-.2],[.5,-.035],[.495,.102],
  [.475,.245],[.434,.367],[.385,.455],[.321,.5],[.27,.489],[.223,.459],[.186,.386],
  [.151,.27],[.131,.115],[.13,-.09],[.145,-.31],[.19,-.5]],
 // Faceted stoneware foot and hollow tapered linen shade.
 16:[[0,-.5],[.205,-.5],[.226,-.477],[.38,-.228],[.49,-.018],[.5,.025],[.477,.076],
  [.383,.205],[.27,.312],[.195,.375],[.211,.468],[.203,.5],[0,.5]],
 17:[[.489,-.5],[.5,-.5],[.279,.5],[.269,.5],[.489,-.5]]
}
function tableLight(out:Shape[],a:Furn,index:number,lift:number,color:number){
 const [, ,W,D,H]=catalog[a.k],angle=a.r*Math.PI/2,brass=0xb78a4c
 function round(lo:number,hi:number,diam:number,c:number,axis=10,map?:TextureKind,z=0){
  const v=z*a.d/D
  out.push(shape(index,a.x-px*v*Math.sin(angle),a.z+px*v*Math.cos(angle),
   lift+(lo+hi)*a.h/(2*H),diam*a.w/W,diam*a.d/D,(hi-lo)*a.h/H,c,-angle,axis,map))
 }
 const warm=a.lit?0xffe6bc:0xf9f6f0
 if(a.k===setago){
  round(0,.15,13.2,0x263444)
  round(.15,2.1,14.1,0x44576a,10,'enamel')
  round(2.1,2.22,14,0x51677e)
  round(2.22,12.85,7,color,10,'splash')
  round(5.5,6.6,1.08,brass,3,'steel',3.65)
  round(12.55,12.8,16.9,warm)
  round(12.8,22,18,warm,14,a.lit?'opal':'enamel')
 }else if(a.k===varmblixt){
  round(0,.3,22,0x4c352d)
  round(.3,.84,25,0xaa5927)
  round(.84,11,30,color,15,a.lit?'amber':'splash')
 }else{
  round(0,13.1,17.4,color,16,'clay')
  round(13,13.45,3.8,0xcbbb9e)
  round(13.45,16.5,1.8,brass)
  round(16.4,18,3.4,0xdbcab0)
  round(17.2,23.5,5.5,warm,3)
  round(14.5,27,24,warm,17,a.lit?'linenLight':'weave')
 }
}
// A schematic print drawn in local coordinates rather than embedding a
// photograph. The oak edge is included within the 50 × 70 cm footprint.
function moodsPrint(out:Shape[],a:Furn,index:number,oak:number){
 const angle=a.r*Math.PI/2,C=Math.cos(angle),S=Math.sin(angle)
 const paper=0xf6ede4,red=0xe94329,base=a.mount??112
 function mark(x:number,y:number,w:number,h:number,c:number,z=.91,axis=-1,roll=0){
  const u=(x/50-.5)*a.w,v=(z-.5)*a.d
  out.push(shape(index,a.x+px*(u*C-v*S),a.z+px*(u*S+v*C),base+(1-y/70)*a.h,
   w*a.w/50,axis===18?.012:a.d*(z===.5?.96:z===.4?.77:.008),h*a.h/70,c,-angle,axis,
   z===.5?'oak':undefined,0,roll))
 }
 mark(25,35,49,69,paper,.4)
 for(const x of [.55,49.45])mark(x,35,1.1,70,oak,.5)
 for(const y of [.55,69.45])mark(25,y,47.8,1.1,oak,.5)
 const dot=(x:number,y:number,w:number,h=w,c=paper,z=.94)=>mark(x,y,w,h,c,z,18)
 function line(x:number,y:number,u:number,v:number,t:number,c=paper){
  mark((x+u)/2,(y+v)/2,Math.hypot(u-x,v-y),t,c,.963,-1,Math.atan2(y-v,u-x))
 }
 const palette=[0x641409,0xf6c8ce,0x323d9d,0xf5c777,0xf44128,0x265f52,0x111749,0xe66a42,0x6399c6]
 for(let i=0;i<9;i++){
  const x=10.4+(i%3)*14.6,y=17.7+Math.floor(i/3)*17
  dot(x,y,11.3,11.3,palette[i],.86)
  for(const s of [-1,1]){
   const u=x+s*2.35
   line(u-.61,y-2.67,u+.61,y-2.67+(i===3?.48*s:i===5?-.42*s:0),.19)
   if(i===6||i===8){
    line(u-.45,y-1.3,u,y-1,.21);line(u,y-1,u+.45,y-1.3,.21)
   }else if(i===2){
    for(const n of [-1,1])line(u-.38,y-1.1+n*.36,u+.38,y-1.1-n*.36,.2)
   }else dot(u,y-1.05,.8)
  }
  dot(x+(i===2?-.23:0),y+.45,i%3===0?.8:.43,i===2?1.52:.79)
  if(i===1||i===6)dot(x,y+2.7,1.12,.52)
  else if(i===5||i===7)dot(x,y+2.53,.81)
  else{
   const slope=i===2?-.28:.26
   line(x-.57,y+2.44,x,y+2.44+slope,.19);line(x,y+2.44+slope,x+.57,y+2.26,.19)
  }
  if(i===4)for(const s of [-1,1])dot(x+s*3.47,y+2.4,.74)
 }
 for(const [x,y] of [[42.5,5.5],[7.5,63.9]]){
  dot(x,y,5.7,5.7,red,.86);dot(x,y,3.8,3.8)
 }
 function monogram(x:number,y:number,k:number){
  const stroke=(u:number,v:number,p:number,q:number)=>line(x+u*k,y+v*k,x+p*k,y+q*k,k,red)
  stroke(-2.2,-2.7,-2.2,2.7);stroke(-2.2,-2.4,0,1);stroke(0,1,2.2,-2.4);stroke(2.2,-2.7,2.2,2.7)
 }
 monogram(7.5,5.5,1)
 function letterD(x:number,y:number,k:number){
  dot(x,y,5.2*k,5.5*k,red,.86);dot(x,y,3.2*k,3.5*k)
  mark(x-1.92*k,y,1.4*k,5.5*k,red,.965)
 }
 letterD(42.5,63.9,1)
 monogram(23,4.6,.19)
 line(23.8,5,24.3,4,.17,red);line(24.3,4,24.7,5,.17,red)
 letterD(25.6,4.6,.19)
 dot(27,4.6,1.1,1.1,red,.86);dot(27,4.6,.67)
 for(let row=0;row<2;row++)for(let j=0;j<4+row;j++)
  mark(18-row*2.25+j*4.6,63.1+row*1.6,2.8+.32*(j%3),.19,red)
}
function furniture(out:Shape[],a:Furn,index:number,lift=0){
 const {w,d,h}=a,angle=a.r*Math.PI/2,C=Math.cos(angle),S=Math.sin(angle)
 const color=parseInt(a.color.slice(1),16),dark=tint(color,.73),light=tint(color,1.13),kind=catalog[a.k][1]
 const wood=0xb58a5b,ink=0x273337,chrome=0xa9bbc0,white=0xf6f8f6,linen=0xf1ede3
 // Normalised local coordinates make dimensions, colour and rotation editable.
 function b(x:number,y:number,z:number,bw:number,bh:number,bd:number,c=color,texture?:TextureKind,axis=-1,tilt=0,roll=0){
  const X=x*w,Z=z*d
  out.push(shape(index,a.x+px*(X*C-Z*S),a.z+px*(X*S+Z*C),y*h,bw*w,bd*d,bh*h,c,-angle,axis,texture,tilt,roll))
 }
 function feet(top:number,offset=.415,material=wood){
  for(const q of [-1,1])for(const p of [-1,1]){
   const size=Math.min(5,w*.11,d*.11)
   b(q*offset,top/2,p*.4,size/w,top,size/d,material,'oak')
   b(q*offset,.012,p*.4,size*.88/w,.024,size*.88/d,ink)
  }
 }
 function pillows(y:number,z:number,width:number,count:number){
  for(let i=0;i<count;i++){
   const u=width*((i+.5)/count-.5)
   b(u,y,z,width*.95/count,.16,.21,linen,'fabric')
   b(u,y+.023,z,width*.89/count,.165,.188,white,'fabric')
  }
 }
 function cabinet(top:number,columns:number,rows:number){
  b(0,.045,0,.91,.09,.86,dark,'oak')
  b(0,(top+.044)/2,-.024,.986,top-.116,.95,dark,'oak')
  const countertop=a.k===27||a.k===31
  b(0,top-.017,0,1,.034,1,countertop?linen:light,countertop?undefined:'oak')
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
   const x=(i+.5)/columns-.5,step=(top-.13)/rows,y=.092+step*(j+.5)
   b(x,y,.467,.972/columns,step*.966,.066,color,'oak')
   const vertical=rows===1&&h>100
   const X=x+(vertical&&columns>1?(i%2?-.37:.37)/columns:0)
   b(X,y+(vertical?0:step*.25),.512,vertical?.022:.32/columns,vertical?.14:Math.min(.035,2/h),.035,ink)
  }
 }
 switch(kind){
  case 'patioTable':{
   for(const q of [-1,1]){
    for(const p of [-1,1]){
     b(q*.434,.462,p*.412,.037,.91,.068,ink)
     b(q*.434,.016,p*.412,.041,.032,.075,0x1d282c)
    }
    b(q*.434,.898,0,.042,.084,.922,ink)
    b(0,.898,q*.413,.966,.083,.061,ink)
   }
   for(let j=0;j<8;j++)b(0,.969,(j-3.5)/8,1,.062,.117,j%2?color:tint(color,.94),'oak')
   break
  }
  case 'patioChair':{
   for(const q of [-1,1]){
    for(const p of [-1,1])b(q*.419,.326,p*.379,.058,.64,.059,ink)
    b(q*.419,.641,0,.075,.037,.85,wood,'oak')
    b(q*.419,.739,-.419,.06,.52,.06,ink,undefined,-.1)
    b(q*.419,.45,0,.048,.045,.85,ink)
   }
   b(0,.486,0,.8,.087,.838,color,'fabric')
   b(0,.763,-.401,.8,.452,.077,color,'fabric',-1,-.1)
   for(let j=0;j<4;j++)b(0,.617+j*.103,-.336-j*.016,.78,.014,.025,dark)
   b(0,.976,-.451,.89,.036,.048,ink)
   break
  }
  case 'bed':{
   feet(.13)
   b(0,.29,0,.99,.34,.985,dark,'fabric')
   b(0,.56,-.464,1,.88,.072,color,'fabric')
   const count=w>125?2:1
   for(let i=0;i<count;i++)b(((i+.5)/count-.5)*.95,.72,-.425,.936/count,.52,.06,light,'fabric')
   b(0,.515,.03,.96,.24,.91,linen,'fabric')
   b(0,.652,.15,.995,.135,.69,color,'fabric')
   b(0,.72,-.148,.987,.061,.092,light,'fabric')
   b(0,.726,.365,.997,.038,.153,dark,'fabric')
   for(const z of [.302,.428])b(0,.748,z,.995,.008,.009,linen,'fabric')
   pillows(.702,-.29,.91,count)
   break
  }
  case 'portable':tableLight(out,a,index,lift,color);break
  case 'print':moodsPrint(out,a,index,color);break
  case 'besta':{
   const front=0xf9f9f6
   // White-stained oak shell, inset plinth, cable slot and three flush fronts.
   b(0,.057,0,.957,.114,.83,tint(color,.73),'oak')
   b(0,.505,-.024,1,.91,.952,color,'oak')
   b(0,.534,.453,.995,.894,.012,0x625e55)
   b(0,.98,.023,1,.04,.858,color,'oak')
   for(const sign of [-1,1]){
    b(sign*.272,.98,-.453,.456,.04,.094,color,'oak')
    b(sign*.492,.485,-.022,.016,.929,.952,tint(color,.94),'oak')
   }
   b(0,.963,-.453,.088,.005,.094,0x665c52)
   for(const side of [-1,0,1]){
    b(side/3,.521,.477,.331,.935,.046,front,'splash')
    b(side/3,.984,.479,.33,.007,.042,0xeeeae6)
    for(const end of [-1,1])b(side/3+end*.141,.023,0,.03,.046,.68,0x4b4945)
   }
   break
  }
  case 'kitchen':photoKitchen(out,a,index);break
  case 'melva':melvaSofa(out,a,index,lift,color);break
  case 'sofa':{
   feet(.13)
   b(0,.25,0,.982,.29,.97,dark,'fabric')
   b(0,.63,-.43,.985,.68,.14,color,'fabric')
   const n=Math.max(1,Math.min(6,Math.round(w/76))),seat=.79/n
   for(let i=0;i<n;i++){
    const u=seat*(i+.5-n/2)
    b(u,.442,.118,seat*.98,.207,.748,color,'fabric')
    b(u,.51,.49,seat*.95,.014,.013,light)
    b(u,.75,-.263,seat*.975,.484,.19,light,'fabric',-1,-.12)
    b(u,.74,-.16,.038,.035,.02,dark,undefined,3)
   }
   for(const q of [-1,1]){
    b(q*.448,.46,.02,.104,.434,.96,color,'fabric')
    b(q*.448,.673,.02,.103,.038,.932,light,'fabric')
    if(n>1)b(q*.298,.717,.012,.16,.34,.185,q<0?0xd99e72:linen,'fabric',-1,-.25,q*.16)
   }
   break
  }
  case 'pad':
   feet(.14)
   b(0,.46,0,.96,.65,.95,dark,'fabric')
   b(0,.854,0,1,.292,1,color,'fabric')
   for(const q of [-1,1])b(q*.46,.997,0,.008,.006,.93,light)
   break
  case 'ande':{
   // Centimetres from the rear edge. The post defines the back of the
   // envelope. Edge bevels, pads, thicknesses and coating tone are estimates.
   const post=1.25,centre=20.8
   function disc(z:number,lo:number,hi:number,diam:number,tone:number){
    const v=(z/40.8-.5)*d
    out.push(shape(index,a.x-px*v*S,a.z+px*v*C,lift+(lo+hi)*h/114,
     diam*w/40,diam*d/40.8,(hi-lo)*h/57,tone,-angle,10,'enamel'))
   }
   disc(centre,0,.09,38.8,tint(color,.59))
   disc(centre,.09,.51,40,tint(color,.91))
   disc(centre,.51,.56,39.9,color)
   disc(post,.1,56.9,2.5,color)
   disc(post,.56,.67,2.5,tint(color,.85))
   disc(post,54.32,54.58,2.5,tint(color,.86))
   disc(centre,54.58,54.95,40,tint(color,.9))
   disc(centre,54.95,55,39.9,color)
   disc(post,56.9,56.95,2.5,tint(color,.74))
   disc(post,56.95,57,2.44,tint(color,1.05))
   break
  }
  case 'trayTable':homaryTable(out,a,index,lift);break
  case 'table':
   feet(.93)
   for(const q of [-1,1]){
    b(0,.876,q*.39,.84,.115,.04,dark,'oak')
    b(q*.415,.876,0,.027,.115,.78,dark,'oak')
   }
   b(0,.945,0,.99,.058,.99,dark,'oak')
   b(0,.975,0,1,.05,1,color,'oak')
   break
  case 'chair':
   if(a.k===15){
    b(0,.247,0,.096,.49,.096,chrome,undefined,2)
    for(let j=0;j<5;j++){
     const a=j*2*Math.PI/5
     b(.33*Math.cos(a),.047,.33*Math.sin(a),.115,.092,.115,ink,undefined,3)
     b(.16*Math.cos(a),.094,.16*Math.sin(a),.36,.039,.045,ink)
     out[out.length-1].angle-=a
    }
   }else feet(.46,.382)
   b(0,.47,0,.908,.095,.934,wood,'oak')
   b(0,.54,0,1,.105,1,color,'fabric')
   for(const q of [-1,1])b(q*.382,.73,-.404,.075,.476,.08,wood,'oak')
   b(0,.871,-.408,.985,.254,.156,dark,'fabric',-1,-.1)
   b(0,.87,-.33,.922,.227,.072,color,'fabric',-1,-.1)
   break
  case 'shelf':
   for(const q of [-1,1])b(q*.476,.5,0,.048,1,1,color,'oak')
   b(0,.5,-.473,.94,1,.054,dark,'oak')
   for(let i=0;i<=5;i++)b(0,.016+i*.193,0,.92,.032,1,light,'oak')
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const height=.108+(i*7+j)%5*.009
    b((j%2?-.38:.38)+(j%2?1:-1)*i*.078,.033+j*.193+height/2,.095,.074,height,.63,[0x617c79,linen,0xb56b51,0x375364][(j+i)%4])
   }
   break
  case 'tv':
   cabinet(1,3,1)
   b(0,1.02,0,.325,.04,.48,ink)
   b(0,1.12,-.05,.08,.23,.09,ink)
   b(0,1.17+w*.215/h,-.058,.79,w*.45/h,.085,ink)
   b(0,1.17+w*.215/h,-.012,.769,w*.427/h,.013,0x233541)
   break
  case 'cab':
   cabinet(1,Math.min(6,Math.max(1,Math.round(w/62))),a.k===12?2:[13,18,37].includes(a.k)?3:1)
   break
  case 'fridge':
   b(0,.51,-.04,1,.98,.92,dark)
   for(const [y,height] of [[.186,.322],[.68,.64]]){
    b(0,y,.453,.992,height,.094,color)
    b(-.377,y,.52,.034,.176,.045,0x626e74)
   }
   break
  case 'washer':
   b(0,.5,0,1,1,.96,color)
   b(0,.883,.484,.96,.153,.032,white)
   b(.217,.883,.51,.31,.073,.028,ink)
   b(-.214,.883,.513,.138,.057,.138,chrome,undefined,1)
   if(a.k===30)b(0,.736,.5,.75,.03,.06,ink)
   else for(const [size,z,c] of [[.746,.481,white],[.687,.516,ink],[.55,.523,chrome],[.49,.53,0x233541]])
    b(0,.442,z,size,.05*d/h,size*w/d,c,undefined,1)
   break
  case 'hob':
   cabinet(.96,1,1)
   b(0,.977,0,.985,.046,.99,ink)
   for(const q of [-1,1])for(const p of [-1,1]){
    const f=Math.min(w,d)*(q===p?.368:.291)
    b(q*.223,1,p*.22,f/w,.008,f/d,chrome,undefined,2)
    b(q*.223,1.004,p*.22,f*.91/w,.007,f*.91/d,0x233541,undefined,2)
   }
   b(0,.45,.504,.87,.51,.04,ink)
   b(0,.66,.54,.73,.027,.041,chrome)
   break
  case 'sink':case 'tub':case 'shower':{
   const shower=kind==='shower',tub=kind==='tub'
   if(!shower&&!tub)cabinet(.925,2,1)
   else b(0,.43,0,.983,.86,.98,color)
   b(0,.935,0,1,.13,1,white)
   b(0,1,.03,.865,.015,.74,0xa9bbc0)
   b(0,1.009,.03,.809,.01,.666,0xdce9ea)
   b(0,1.019,.129,4/w,.009,4/d,0x626e74,undefined,2)
   if(!shower){
    b(0,1+8/h,-.406,3/w,16/h,3/d,chrome,undefined,2)
    b(0,1+16/h,-.27,3/w,3/h,.31,chrome)
    b(0,1+15/h,-.123,3/w,3/h,3/d,chrome)
   }
   break
  }
  case 'wc':
   b(0,.36,-.012,.702,.718,.76,color,undefined,3)
   b(0,.71,.073,1,.44,.84,white,undefined,3)
   b(0,.935,.073,.956,.106,.8,white,undefined,2)
   b(0,.568,-.42,.911,.86,.16,color)
   break
  case 'plant':
   b(0,.14,0,.672,.28,.672,0xb87958,undefined,2)
   b(0,.28,0,.72,.066,.72,0xd29b78,undefined,2)
   b(0,.31,0,.612,.018,.612,0x4c392b,undefined,2)
   b(0,.565,0,.069,.51,.069,wood,undefined,2)
   for(let i=0;i<13;i++){
    const u=i*2.4,r=.28-i*.014
    b(r*Math.sin(u),.445+i*.037,r*Math.cos(u),.262,.316,.14,[dark,color,light][i%3],undefined,3,Math.cos(u)*.55,-Math.sin(u)*.55)
   }
   break
  case 'lamp':
   b(0,.017,0,.72,.034,.72,ink,undefined,2)
   b(0,.416,0,.064,.827,.064,chrome,undefined,2)
   b(0,.88,0,1,.231,1,color,'fabric',2)
   for(const y of [.765,.994])b(0,y,0,1,.012,1,dark,undefined,2)
   break
  case 'rug':
   if(a.k===bodensee){
    // Woven core, double-weft face, bound sides and narrow flat end weaves.
    const edge=Math.min(.012,1.05/w),hem=Math.min(.025,2.4/d)
    b(0,.27,0,1,.54,1,tint(color,.81))
    b(0,.76,0,1-edge*2,.48,1-hem*2,color,'wool')
    for(const q of [-1,1]){
     b(q*(.5-edge/2),.73,0,edge,.46,1,tint(color,.93),'fabric')
     b(0,.69,q*(.5-hem/2),1-2*edge,.36,hem,tint(color,.94),'fabric')
     b(0,.89,q*(.5-hem*.78),1-2*edge,.05,hem*.12,tint(color,.8))
     b(0,.89,q*(.5-hem*.27),1-2*edge,.05,hem*.18,light)
    }
    break
   }
   b(0,.38,0,1,.76,1,dark,'fabric')
   b(0,.795,0,.94,.14,.92,linen,'fabric')
   b(0,.93,0,.92,.14,.9,color,'fabric')
   break
  default:{
   const missing:never=kind
   throw new Error('Unbekanntes Möbelmodell '+missing)
  }
 }
}

function apartmentGraph(items:Furn[],high:boolean,finish=3,walkMode=false):Shape[]{
 const shapes=building(high,finish,walkMode).slice()
 const rugs=items.filter(a=>!a.off&&isRug(a))
 const indices:number[]=[]
 items.forEach((a,i)=>{
  if(a.gym!==undefined)indices[a.gym]=i
  else if(!a.off)furniture(shapes,a,i,portable(a)?lightHeight(a,items,rugs):
   a.k===homary||a.k===melva||a.k===ande||a.k===besta?supportHeight(a,rugs):0)
 })
 if(!indices.length)return shapes
 const equipment=gymArray(items)
 const rowing=equipment[4].assembled===true
 const models=equipment.map((a,i)=>i===5||i===9?a:{...a,w:i===4&&rowing?61:data[i][3],d:i===4&&rowing?244:data[i][4]})
 for(const shape of graph({...gymSize,A:models,rowing})){
  const a=equipment[shape.device],model=models[shape.device],rot=a.r%2
  if(a.w!==model.w||a.d!==model.d){
   const sx=a.w/model.w,sz=a.d/model.d
   shape.x=a.x/100+(shape.x-a.x/100)*(rot?sz:sx)
   shape.z=a.z/100+(shape.z-a.z/100)*(rot?sx:sz)
   if(shape.axis===-1||shape.axis===3){shape.w*=sx;shape.d*=sz}
   else if(shape.axis===0)shape.h*=sx
   else if(shape.axis===1)shape.h*=sz
  }
  shape.x+=(gymX-leftEdge)/px/100;shape.z+=(gymZ-topEdge)/px/100
  shape.device=indices[shape.device]
  shapes.push(shape)
 }
 return shapes
}
