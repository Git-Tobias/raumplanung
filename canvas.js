function pt(x,y,z){
 if(!origin)return [x,y,z]
 const a=origin,u=a.r*pi/2
 if(a.roll||a.tilt){
  y-=a.y
  if(a.roll)[x,y]=[x*C(a.roll)-y*S(a.roll),x*S(a.roll)+y*C(a.roll)]
  if(a.tilt)[y,z]=[y*C(a.tilt)-z*S(a.tilt),y*S(a.tilt)+z*C(a.tilt)]
  y+=a.y
 }
 return [a.x+x*C(u)-z*S(u),y,a.z+x*S(u)+z*C(u)]
}
// Keep one sphere per solid and the outward plane per convex face.
// Neither the view frustum nor hidden back faces need rasterising.
const solids=[]
function appendSolid(s){
 const x=s.x*100,y=s.y*100,z=s.z*100
 const ring=s.axis===4||s.axis===5||s.axis===7
 const first=triangles.length
 origin={x,y,z,r:-s.angle*2/pi,roll:s.roll,tilt:s.axis===2?pi/2:s.tilt,ring}
 if(melvaSections[s.axis]){
  const {vertices,faces}=melvaMesh(s.axis,2)
  const points=vertices.map(([u,v,w])=>pt(u*s.w*100,y+v*s.h*100,w*s.d*100))
  for(const [a,b,c,d=a] of faces)quad(points[a],points[b],points[c],points[d],s.surface.color)
 }else if(s.axis===18){
  const centre=pt(0,y,0),point=t=>pt(s.w*50*C(t),y+s.h*50*S(t),0)
  for(let i=0;i<24;i++)quad(centre,point(i*pi/12),point((i+1)*pi/12),centre,s.surface.color)
 }else if(s.axis===9||s.axis===10||lampProfiles[s.axis]){
  // Hollow rims need inward faces too, and caps only on the two solid plates.
  origin.ring=true
  const profile=s.axis===9?trayProfile:lampProfiles[s.axis]||[[0,-.5],[.5,-.5],[.5,.5],[0,.5]]
  const section=t=>profile.map(([r,h])=>pt(r*s.w*100*C(t),y+h*s.h*100,r*s.d*100*S(t)))
  let prev=section(0)
  const count=lampProfiles[s.axis]?24:48
  const glow=['amber','opal','linenLight'].includes(s.surface.mapKind)
  const tone=glow?tint(s.surface.color,1.18):s.surface.color
  for(let i=1;i<=count;i++){
   const next=section(i*2*pi/count)
   for(let j=1;j<profile.length;j++)quad(prev[j-1],prev[j],next[j],next[j-1],tone)
   prev=next
  }
 }else if(s.axis===8){
  const a=s.w*50,b=s.d*50,t=s.h*50
  const [A,B,C,D,E,F]=[-t,t].flatMap(k=>[pt(-a,y+k,-b),pt(a,y+k,-b),pt(a,y+k,b)])
  const c=s.surface.color
  quad(A,B,C,A,c);quad(D,E,F,D,c);quad(A,B,E,D,c);quad(B,C,F,E,c);quad(A,C,F,D,c)
 }else if(s.axis>=3)curvedPart(s)
 else if(s.axis<0)B(0,y,0,s.w*100,s.h*100,s.d*100,s.surface.color)
 else wheel(0,y,0,s.w*50,s.h*100,s.surface.color,s.axis,s.d*50)
 const radius=50*(ring?s.w+s.h:Math.hypot(s.w,s.h,s.d))
 const kind=s.surface.mapKind
 const wool=kind==='wool'?{...woolWeave(),c:C(s.angle),s:S(s.angle),sx:8/(s.w*100),sz:10/(s.d*100)}:null
 solids.push({x,y,z,radius,first,end:triangles.length,wool,field:surfaceField(kind),glass:kind==='clearGlass'||kind==='sash'})
}
// Draw clear screens after the opaque scene so tiles and fittings remain
// visible in the offline renderer. The panes never overlap except at seams.
function throughGlass(pixel){
 const red=((pixel&255)*.84+27)|0
 const green=(((pixel>>>8)&255)*.84+36)|0
 const blue=(((pixel>>>16)&255)*.84+38)|0
 return 0xff000000|(blue<<16)|(green<<8)|red
}
function quad(a,b,c,d,col){
 const u=b.map((q,i)=>q-a[i]),v=c.map((q,i)=>q-a[i])
 let X=u[1]*v[2]-u[2]*v[1],Y=u[2]*v[0]-u[0]*v[2],Z=u[0]*v[1]-u[1]*v[0]
 if(!X&&!Y&&!Z){
  const w=d.map((q,i)=>q-a[i])
  X=u[1]*w[2]-u[2]*w[1];Y=u[2]*w[0]-u[0]*w[2];Z=u[0]*w[1]-u[1]*w[0]
 }
 const side=X*(a[0]-origin.x)+Y*(a[1]-origin.y)+Z*(a[2]-origin.z)<0?-1:1
 const f=.62+.38*Math.abs((.48*X+.83*Y-.27*Z)/Math.hypot(X,Y,Z)||0)
 const rgb=[16,8,0].map(k=>Math.round((col>>k&255)*f))
 const tint=0xff000000|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0]
 const sign=origin.ring?0:side
 triangles.push([...a,...b,...c,...d,tint,X*sign,Y*sign,Z*sign])
}
function B(x,y,z,w,h,d,col=0x354249){let p=Array.from({length:8},(_,i)=>pt(x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2));for(let j of [[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]])quad(...j.map(k=>p[k]),col)}
function wheel(x,y,z,r,w,col,axis=0,r2=r){const n=r<3?8:r<10?12:20;function p(i,h){let a=i*2*pi/n,b=r*C(a),c=r2*S(a);return axis?pt(x+b,y+c,z+h):pt(x+h,y+b,z+c)}for(let i=0;i<n;i++){let a=p(i,w/2),b=p(i+1,w/2),c=p(i+1,-w/2),d=p(i,-w/2);quad(a,b,c,d,col);for(let h of [w/2,-w/2]){let m=axis?pt(x,y,z+h):pt(x+h,y,z);quad(m,p(i,h),p(i+1,h),m,col)}}}
// Tessellate curved parts once when the scene changes.
function curvedPart(s){
 const {axis,surface}=s,y=s.y*100,r=s.w*50,h=s.h*50,d=s.d*50
 const ring=axis===4||axis===5||axis===7
 const n=axis===3?12:axis===6?8:axis===7?10:20
 const m=axis===3?7:ring?4:1
 function vertex(i,j){
  const u=(axis===7?pi:2*pi)*i/n
  if(axis===6)return pt(r*C(u),y+(j?1:-1)*h,r*S(u))
  const t=ring?2*pi*j/m:pi*(j/m-.5)
  if(!ring)return pt(r*C(u)*C(t),y+h*S(t),d*S(u)*C(t))
  const a=r+h*C(t),z=h*S(t)
  return axis===5?pt(z,y+a*S(u),-a*C(u)):pt(a*C(u),y+a*S(u),z)
 }
 let prev=Array.from({length:m+1},(_,j)=>vertex(0,j))
 for(let i=1;i<=n;i++){
  const next=Array.from({length:m+1},(_,j)=>vertex(i,j))
  for(let j=0;j<m;j++)quad(prev[j],next[j],next[j+1],prev[j+1],surface.color)
  if(axis===6)for(let k=0;k<2;k++){
   const center=pt(0,y+(k?1:-1)*h,0)
   quad(center,prev[k],next[k],center,surface.color)
  }
  prev=next
 }
}
let frameBuffer
const cam=new Float64Array(12),vs=new Float64Array(18)
function render(){
const {min,max,ceil,hypot}=Math
const w=c.width,h=c.height
if(frameBuffer?.w!==w||frameBuffer.h!==h){
 const g=ctx.createImageData(w,h)
 frameBuffer={w,h,g,pixels:new Uint32Array(g.data.buffer),depth:new Float32Array(w*h)}
}
const {g,pixels,depth}=frameBuffer
const edge=edgeField()
depth.fill(0)
let cy=C(yaw),sy=S(yaw),sp=S(pitch),cp=C(pitch),f=v==2?h*.74*walkScale(w/h):h*orbitFocal,R=v==2?0:orbitDistance(w/h),ox=v==2?x:lookX,oy=v==2?162:lookY,oz=v==2?z:lookZ
pixels.fill(0xffedf1ee)
if(v===2&&outside)for(let row=0;row<h;row++){
 const sky=Math.min(1,Math.max(0,.5+((row-h/2)/f+pitch)*.8))
 const color=0xff000000|((231+sky*16)<<16)|((204+sky*40)<<8)|(159+sky*83)
 pixels.fill(color,row*w,(row+1)*w)
}
// Reuse camera and near-plane clipping buffers across all faces.
const fx=w/(2*f),fy=h/(2*f),rx=hypot(1,fx),ry=hypot(1,fy)
const eyeX=ox+R*sy*cp,eyeY=oy+R*sp,eyeZ=oz+R*cy*cp
for(const solid of solids){
 const a=solid.x-ox,b=solid.y-oy,d=solid.z-oz,e=a*sy+d*cy
 const Z=R-e*cp-b*sp,r=solid.radius
 if(Z+r<2)continue
 const X=a*cy-d*sy,Y=-b*cp+e*sp
 const mx=Z*fx+r*rx,my=Z*fy+r*ry
 if(X>mx||X< -mx||Y>my||Y< -my)continue
 for(let idx=solid.first;idx<solid.end;idx++){
 const face=triangles[idx]
 if((eyeX-face[0])*face[13]+(eyeY-face[1])*face[14]+(eyeZ-face[2])*face[15]<0)continue
 let visible=0
 for(let j=0;j<12;j+=3){
  const a=face[j]-ox,b=face[j+1]-oy,d=face[j+2]-oz,e=a*sy+d*cy
  cam[j]=a*cy-d*sy;cam[j+1]=-b*cp+e*sp;cam[j+2]=R-e*cp-b*sp
  if(cam[j+2]>=2)visible++
 }
 if(!visible)continue
 let n=0
 for(let j=0,k=9;j<12;k=j,j+=3){
  if(visible!==4&&(cam[j+2]<2)!==(cam[k+2]<2)){
   const t=(2-cam[j+2])/(cam[k+2]-cam[j+2])
   vs[n++]=cam[j]+t*(cam[k]-cam[j]);vs[n++]=cam[j+1]+t*(cam[k+1]-cam[j+1]);vs[n++]=2
  }
  if(cam[j+2]>=2){vs[n++]=cam[j];vs[n++]=cam[j+1];vs[n++]=cam[j+2]}
 }
 let lo=h,hi=0,minX=w,maxX=0
 for(let j=0;j<n;j+=3){
  const inv=vs[j+2]=1/vs[j+2],x=vs[j]=w/2+f*vs[j]*inv,y=vs[j+1]=h/2+f*vs[j+1]*inv
  if(y<lo)lo=y
  if(y>hi)hi=y
  if(x<minX)minX=x
  if(x>maxX)maxX=x
 }
 if(hi<=0||lo>=h||maxX<0||minX>=w)continue
 const color=face[12],field=solid.field
 const mapped=field&&(field.paint?face[14]===0:face[14]>0)
 const wallTone=face[13]!==0?.91:.956
 for(let y=max(0,ceil(lo)),endY=min(h,hi);y<endY;y++){
  let left=Infinity,right=-Infinity,L,U
  for(let j=0,k=n-3;j<n;k=j,j+=3){
   if((vs[j+1]>y)===(vs[k+1]>y))continue
   const t=(y-vs[k+1])/(vs[j+1]-vs[k+1]),sx=vs[k]+(vs[j]-vs[k])*t,d=vs[k+2]+(vs[j+2]-vs[k+2])*t
   if(sx<left){left=sx;L=d}
   if(sx>right){right=sx;U=d}
  }
  if(right<=left)continue
  const step=(U-L)/(right-left),start=max(0,ceil(left)),end=min(w,right)
  let val=L+(start-left)*step
  if(solid.wool&&face[14]>0){
   const {rgba,n,c,s,sx,sz}=solid.wool,along=(y-h/2)/f*sp-cp
   for(let j=start,k=y*w+start;j<end;j++,k++,val+=step){
    if(val<=depth[k])continue
    depth[k]=val
    const dx=(j-w/2)/f,u=eyeX-solid.x+(dx*cy+along*sy)/val,v=eyeZ-solid.z+(along*cy-dx*sy)/val
    const i=Math.floor((u*c-v*s)*sx*n)&(n-1),t=Math.floor((v*c+u*s)*sz*n)&(n-1)
    const shade=.96+(rgba[4*(t*n+i)]-196)*min(.0013,val*.18)
    const r=min(255,(color&255)*shade),g=min(255,((color>>>8)&255)*shade),b=min(255,((color>>>16)&255)*shade)
    pixels[k]=0xff000000|(b<<16)|(g<<8)|(r|0)
   }
   continue
  }
  if(mapped){
   const {rgba,n,width,length,paint}=field
   const dy=(y-h/2)/f,vertical=-dy*cp-sp,along=dy*sp-cp
   const mask=n-1,sx=n/width,sz=n/length
   for(let j=start,k=y*w+start;j<end;j++,k++,val+=step){
    if(val<=depth[k])continue
    depth[k]=val
    const dist=1/val,dx=(j-w/2)/f
    const u=eyeX+(dx*cy+along*sy)*dist,v=eyeZ+(along*cy-dx*sy)*dist
    const height=eyeY+vertical*dist
    const i=4*((Math.floor((paint?u+v:u)*sx)&mask)+n*(Math.floor((paint?height:v)*sz)&mask))
    const shade=paint?wallTone*min(1,.83+.008*min(height,H-height)):
     .96*(.5+.5*edge.bytes[(v/edge.unit|0)*edge.n+(u/edge.unit|0)]/255)
    pixels[k]=0xff000000|((rgba[i+2]*shade)<<16)|((rgba[i+1]*shade)<<8)|(rgba[i]*shade|0)
   }
   continue
  }
  for(let j=start,k=y*w+start;j<end;j++,k++,val+=step){
   if(val>depth[k]){depth[k]=val;pixels[k]=solid.glass?throughGlass(pixels[k]):color}
  }
 }
 }
}
ctx.putImageData(g,0,0)
}
