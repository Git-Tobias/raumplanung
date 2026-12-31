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
