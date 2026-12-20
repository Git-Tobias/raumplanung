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
function quad(a,b,c,d,col){let u=b.map((q,i)=>q-a[i]),v=d.map((q,i)=>q-a[i]),[X,Y,Z]=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],f=.62+.38*Math.abs((.48*X+.83*Y-.27*Z)/Math.hypot(X,Y,Z)||0),rgb=[16,8,0].map(k=>Math.round((col>>k&255)*f));triangles.push([[a,b,c,d],rgb])}
function B(x,y,z,w,h,d,col=0x354249){let p=Array.from({length:8},(_,i)=>pt(x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2));for(let j of [[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]])quad(...j.map(k=>p[k]),col)}
function wheel(x,y,z,r,w,col,axis=0){function p(i,h){let a=i*pi/10,b=r*C(a),c=r*S(a);return axis?pt(x+b,y+c,z+h):pt(x+h,y+b,z+c)}for(let i=0;i<20;i++){let a=p(i,w/2),b=p(i+1,w/2),c=p(i+1,-w/2),d=p(i,-w/2);quad(a,b,c,d,col);for(let h of [w/2,-w/2]){let m=axis?pt(x,y,z+h):pt(x+h,y,z);quad(m,p(i,h),p(i+1,h),m,col)}}}
let frameBuffer
function render(){
const w=c.width,h=c.height
if(frameBuffer?.w!==w||frameBuffer.h!==h){
 const g=ctx.createImageData(w,h)
 frameBuffer={w,h,g,pixels:new Uint32Array(g.data.buffer),depth:new Float32Array(w*h)}
}
const {g,pixels,depth}=frameBuffer
depth.fill(0)
let cy=C(yaw),sy=S(yaw),sp=S(pitch),cp=C(pitch),f=v==2?h*.74*walkZoom:Math.min(w,h)*2.65*zoom,R=v==2?0:Math.max(W,D)*5.1,ox=v==2?x:lookX,oy=v==2?162:90,oz=v==2?z:lookZ
pixels.fill(0xffedf1ee)
function proj([a,b,d]){a-=ox;b-=oy;d-=oz;let e=a*sy+d*cy;return [a*cy-d*sy,-b*cp+e*sp,R-e*cp-b*sp]}
for(let [points,[r,b,a]] of triangles){let p=points.map(proj),u=p[3],vs=[];for(let q of p){if((q[2]<2)!=(u[2]<2)){let m=(2-q[2])/(u[2]-q[2]);vs.push([q[0]+m*(u[0]-q[0]),q[1]+m*(u[1]-q[1]),2])}if(q[2]>=2)vs.push(q);u=q}if(vs.length<3)continue
let lo=h,hi=0;for(let q of vs){q[2]=1/q[2];q[0]=w/2+f*q[0]*q[2];q[1]=h/2+f*q[1]*q[2];lo=Math.min(lo,q[1]);hi=Math.max(hi,q[1])}
if(hi<0||lo>=h||vs.every(q=>q[0]<0)||vs.every(q=>q[0]>=w))continue
let color=0xff000000|(a<<16)|(b<<8)|r
for(let y=Math.max(0,Math.ceil(lo));y<Math.min(h,hi);y++){let left=Infinity,right=-Infinity,L,U,prev=vs.at(-1);for(let q of vs){if((q[1]>y)!=(prev[1]>y)){let t=(y-prev[1])/(q[1]-prev[1]),sx=prev[0]+(q[0]-prev[0])*t,d=prev[2]+(q[2]-prev[2])*t;if(sx<left){left=sx;L=d}if(sx>right){right=sx;U=d}}prev=q}
let step=(U-L)/(right-left),start=Math.max(0,Math.ceil(left)),end=Math.min(w,right),val=L+(start-left)*step;for(let j=start;j<end;j++,val+=step){let k=y*w+j;if(val>depth[k]){depth[k]=val;pixels[k]=color}}}}
ctx.putImageData(g,0,0)}
