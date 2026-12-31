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
 if(models[a.k].id==='kueche-kuehlschrank'){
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
 const half=W/2,corner=models[a.k].id==='kueche-fenster'
 piece(half,5.5,25,W,11,48,trim,'enamel')
 piece(half,models[a.k].id==='kueche-spuele'?42:49,27,W-.15,models[a.k].id==='kueche-spuele'?62:76,54,tint(cream,.67))
 function work(x:number,z:number,w:number,d:number){
  piece(x,89,z,w,4,d,oak,'walnut')
 }
 if(models[a.k].id!=='kueche-spuele')work(half,30,W,60)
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
 if(models[a.k].id==='kueche-mikrowelle'){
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
 if(models[a.k].id==='kueche-backofen'){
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
 if(models[a.k].id==='kueche-spueler'){
  door(0,W,11,75)
  metal(half,81,55,W-.4,11.8,2.4)
  piece(half,81,56.4,23,4,.6,black)
  for(let j=0;j<4;j++)metal(W-4-j*2,82,56.5,1.4,1.3,.5,chrome)
 }
 if(models[a.k].id==='kueche-spuele'){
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
 if(models[a.k].id==='kueche-spueler'||models[a.k].id==='kueche-spuele'){
  piece(half,193,16,W,76,32,trim)
  door(0,W,191,231,34)
  panel(half,173,33,W-.5,35.6)

 }
}
