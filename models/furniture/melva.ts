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
