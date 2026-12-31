function apartmentGraph(items:Furn[],high:boolean,finish=3,walkMode=false):Shape[]{
 const shapes=building(high,finish,walkMode).slice()
 const rugs=items.filter(a=>!a.off&&isRug(a))
 const indices:number[]=[]
 items.forEach((a,i)=>{
  if(a.gym!==undefined)indices[a.gym]=i
  else if(!a.off)furniture(shapes,a,i,portable(a)?lightHeight(a,items,rugs):
   models[a.k].onRug?supportHeight(a,rugs):0)
 })
 if(!indices.length)return shapes
 const equipment=gymArray(items)
 const rowing=equipment[4].assembled===true
 const equipmentModels=equipment.map((a,i)=>i===5||i===9?a:{...a,w:i===4&&rowing?61:data[i][3],d:i===4&&rowing?244:data[i][4]})
 for(const shape of graph({...gymSize,A:equipmentModels,rowing})){
  const a=equipment[shape.device],model=equipmentModels[shape.device],rot=a.r%2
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
