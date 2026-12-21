// Plan coordinates for the centre, centimetres for lengths, metres in the scene.
// The same shape list drives WebGL and the offline renderer.
function shape(device:number,x:number,z:number,y:number,w:number,d:number,h:number,color:number,
               angle=0,axis=-1,mapKind?:TextureKind,tilt=0,roll=0):Shape{
 const metal=color===0xa9bbc0||color===0xb78a4c||color===0x626e74
 const glossy=color===0xf6f8f6||color===0x233541||mapKind==='glass'
 return {device,x:(x-leftEdge)/px/100,z:(z-topEdge)/px/100,y:y/100,
  w:w/100,d:d/100,h:h/100,roll,tilt,axis,angle,
  surface:{color,mapKind,roughness:metal?.32:glossy?.24:mapKind==='fabric'?.9:.7,metalness:metal?.68:.035}}
}
const floorChoices:TextureKind[]=['oak','walnut','concrete']
const floorTones=[0xe3c39b,0x966347,0xc0c1ba]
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
 if(walk)block((leftEdge+rightEdge)/2,(topEdge+bottomEdge)/2,H+3,W,D,6,white)
 const height=high?H:44
 for(const [x,z,w,d] of walls){
  const u=x+w/2,v=z+d/2
  block(u,v,height/2,w/px,d/px,height,wall)
  block(u,v,4,w/px+2.6,d/px+2.6,8,white)
  block(u,v,8.35,w/px+2.8,d/px+2.8,.7,edge)
  block(u,v,height-.8,w/px+.4,d/px+.4,2,high?white:cap)
 }
 for(const [x,z,w,d] of windows2){
  const hor=w>d,len=Math.max(w,d)/px,thick=Math.min(w,d)/px
  const sill=high?90:20,top=high?H-24:height-4,span=top-sill
  function rail(offset:number,depth:number,y:number,length:number,width:number,h:number,c:number,kind?:TextureKind){
   block(x+w/2+px*(hor?offset:depth),z+d/2+px*(hor?depth:offset),y,hor?length:width,hor?width:length,h,c,kind)
  }
  rail(0,0,sill/2,len,thick+4,sill,wall)
  rail(0,0,sill,len+5,thick+12,3,white)
  rail(0,0,sill-2,len,thick+8,1,edge)
  if(high)rail(0,0,H-12,len,thick+4,24,wall)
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
  const doorH=high?Math.min(H-12,203):29
  // Local frame: horizontal distance from hinge along the closed or open leaf.
  function trim(open:boolean,l:number,t:number,y:number,b:number,d:number,h:number,c:number,kind?:TextureKind){
   const ang=Math.atan2(open?v:dz,open?u:dx)
   out.push(shape(-1,x+px*(Math.cos(ang)*l-Math.sin(ang)*t),z+px*(Math.sin(ang)*l+Math.cos(ang)*t),y,b,d,h,c,-ang,-1,kind))
  }
  trim(false,width/2,0,.25,width,21,.5,0xc6ac86,'oak')
  if(high){
   trim(false,width/2,0,(H+doorH)/2,width,12,H-doorH,wall)
   trim(false,width/2,0,doorH+2,width+10,16,6,white)
  }
  for(const pos of [0,width]){
   trim(false,pos,0,doorH/2,3.8,13,doorH,edge)
   for(const q of [-1,1])trim(false,pos,q*7,doorH/2,7,2.1,doorH,white)
  }
  trim(true,leaf/2,0,doorH/2+.5,leaf-2,4,doorH-1,0xc59865,'oak')
  for(const q of [-1,1]){
   trim(true,leaf/2,q*2.15,doorH*.52,leaf-14,.5,doorH*.83,0xd4ae7e,'oak')
   trim(true,leaf-10,q*2.9,doorH*.51,4,1.8,9,0x626e74)
   trim(true,leaf-10,q*5,doorH*.52,2,5,2,brass)
   trim(true,leaf-15,q*7,doorH*.52,12,2,2,brass)
   trim(true,1,0,doorH*(.5+q*.34),4.6,4.6,7,0xa9bbc0)
  }
 }
 buildingCache.set(key,out)
 return out
}

function tint(c:number,f:number){
 return [16,8,0].reduce((n,k)=>n|(Math.min(255,Math.round(((c>>k)&255)*f))<<k),0)
}
function furniture(out:Shape[],a:Furn,index:number){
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
 const indices:number[]=[]
 items.forEach((a,i)=>{
  if(a.gym!==undefined)indices[a.gym]=i
  else if(!a.off)furniture(shapes,a,i)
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
