function components(out:Shape[],a:Furn,index:number){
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
  const countertop=models[a.k].countertop
  b(0,top-.017,0,1,.034,1,countertop?linen:light,countertop?undefined:'oak')
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
   const x=(i+.5)/columns-.5,step=(top-.13)/rows,y=.092+step*(j+.5)
   b(x,y,.467,.972/columns,step*.966,.066,color,'oak')
   const vertical=rows===1&&h>100
   const X=x+(vertical&&columns>1?(i%2?-.37:.37)/columns:0)
   b(X,y+(vertical?0:step*.25),.512,vertical?.022:.32/columns,vertical?.14:Math.min(.035,2/h),.035,ink)
  }
 }
 return {b,feet,pillows,cabinet,color,dark,light,kind,wood,ink,chrome,white,linen,angle,C,S}
}
