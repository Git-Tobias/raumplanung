// Eingabe und alte Speicherstände in cm. Szenengraph in Metern, Y nach oben.
type Item = {name:string,x:number,z:number,r:number,w:number,d:number,off:boolean,info:string}
type Bounds = [number,number,number,number]
type Surface = {color:number,metalness:number,roughness:number}
// -1 box, 0..2 axial cylinders, 3 ellipsoid, 4/5 rings (Z/X), 6 tube, 7 arch.
type Shape = {device:number,axis:number,x:number,y:number,z:number,angle:number,roll:number,tilt:number,w:number,h:number,d:number,surface:Surface}
type Room = {W:number,D:number,H:number,A:Item[],rowing:boolean}
function bounds(a:Item,w=a.w,d=a.d,dx=0,dz=0):Bounds{
 const u=a.r*Math.PI/2
 if(a.r%2)[w,d]=[d,w]
 return [a.x+dx*Math.cos(u)-dz*Math.sin(u)-w/2,a.z+dz*Math.cos(u)+dx*Math.sin(u)-d/2,w,d]
}
function hit([x,y,w,d]:Bounds,[X,Y,B,T]:Bounds){return x<X+B&&X<x+w&&y<Y+T&&Y<y+d}
function collisions({A,W,D,rowing}:Room){
 const parts=A.map((a,i)=>[bounds(a),...(i===0?[bounds(a,220,5,0,-22)]:i===4&&rowing?[bounds(a,122,274)]:[])])
 const bad=new Set<number>(),issues:string[]=[]
 A.forEach((a,i)=>{
  if(a.off)return
  if(parts[i].some(([x,y,w,d])=>x<0||y<0||x+w>W||y+d>D+(x+w<=113?48:0))){
   bad.add(i);issues.push(a.name+' über Raumgrenze')
  }
  for(let j=0;j<i;j++){
   if(A[j].off||i===1&&j===0)continue
   if(parts[i].some(r=>parts[j].some(s=>hit(r,s)))){
    bad.add(i);bad.add(j);issues.push(a.name+' / '+A[j].name)
   }
  }
 })
 return {bad,issues}
}
function snapCm(value:number,step:number){return Math.round(value/step)*step}
function graph({W,D,H,A,rowing}:Room,v:number,yaw:number,bad:Set<number>){
 const shapes:Shape[]=[],C=Math.cos,S=Math.sin,row=()=>rowing
 let origin:Item|undefined,device=-1
 function B(x:number,y:number,z:number,w:number,h:number,d:number,color=0x354249,axis=-1,roll=0,tilt=0){
  const u=(origin?.r??0)*Math.PI/2
  const metal=[0xa9bbc0,0xfbb64c,0x354249,0xc58b57,0x39393c,0xc42235,0xd8d9dc,0x8796a2,0xd9e1e4].includes(color)
  const enamel=[0x263139,0x404c54,0x191f24,0xf4f3ec,0xf06524].includes(color)
  shapes.push({device,axis,roll,tilt,angle:-u,x:((origin?.x??0)+x*C(u)-z*S(u))/100,y:y/100,z:((origin?.z??0)+x*S(u)+z*C(u))/100,
   w:Math.max(.001,Math.abs(w)/100),h:Math.max(.001,Math.abs(h)/100),d:Math.max(.001,Math.abs(d)/100),
   surface:{color,metalness:metal?.67:enamel?.38:.04,roughness:metal?.31:enamel?.48:.78}})
 }
 function wheel(x:number,y:number,z:number,r:number,w:number,col:number,axis=0){B(x,y,z,2*r,w,2*r,col,axis)}
 // Links are defined by their endpoints so inclined frames meet at the joints.
 function link(x:number,y:number,z:number,X:number,Y:number,Z:number,b:number,t:number,color:number,round=false){
  const dx=X-x,dy=Y-y,dz=Z-z
  B((x+X)/2,(y+Y)/2,(z+Z)/2,b,Math.hypot(dx,dy,dz),t,color,round?6:-1,-Math.atan2(dx,Math.hypot(dy,dz)),Math.atan2(dz,dy))
 }
 function oval(x:number,y:number,z:number,w:number,h:number,d:number,color:number){B(x,y,z,w,h,d,color,3)}
 function rim(x:number,y:number,z:number,r:number,gauge:number,color:number,axis=5){B(x,y,z,r*2,gauge,r*2,color,axis)}
 const black=0x101419,frame=0x263139,slate=0x404c54,chrome=0xd9e1e4,orange=0xf06524,white=0xf4f3ec
 function display(y:number,z:number,width:number){
  B(0,y,z,width,width*.8,4,black,-1,0,-.24)
  B(0,y+1,z+2.2,width*.79,width*.48,.6,0x89b6b3,-1,0,-.24)
  for(const q of [-1,0,1])B(q*width*.23,y-width*.275,z+3,width*.13,1,.6,q?slate:orange)
 }
let pale=0xf9f8ee,steel=0xa9bbc0,ink=0x202c32,gold=0xfbb64c,mint=0x54d8ac
B(W/2,-4,D/2,W,7,D,ink);B(56.5,-4,D+24,113,7,48,ink)
for(let i=0;i<W;i+=50)for(let j=0;j<D;j+=50){let w=Math.min(W-i,50),d=Math.min(D-j,50);B(i+w/2,0,j+d/2,w-.55,.8,d-.55,0x59666c)}
if(v==2||C(yaw)>0){B(W*.045,H/2,-4,W*.09,H,8,pale);B(W*.89,H/2,-4,W*.22,H,8,pale);B(W*.435,45,-4,W*.69,90,8,pale);B(W*.435,H-15,-4,W*.69,30,8,pale);B(W*.435,(H+60)/2,-4,W*.69,H-120,1,0xc0eaff);for(let i of [.09,.435,.78])B(W*i,(H+60)/2,-1,5,H-120,8,pale);B(W*.435,90,2,W*.7,4,13,pale)}
if(v==2||S(yaw)>0)B(-4,H/2,(D+48)/2,8,H,D+48,pale)
if(v==2||S(yaw)<0)B(W+4,H/2,D/2,8,H,D,0x61847e)
if(v==2||C(yaw)<0){B((W+113)/2,H/2,D+4,W-113,H,8,pale);B(117,H/2,D+27,8,H,42,pale);B(56,H/2,D+51,113,H,6,pale);B(53,99,D+50,84,198,2,0xd4ae83);for(const q of [9,97])B(q,100,D+45,5,200,7,pale);B(53,201,D+45,93,5,7,pale);B(85,101,D+42,12,2,6,gold)}
if(v==2)B(W/2,H+2,D/2,W+10,4,D+105,pale)
if(v===2||C(yaw)>0)B(W/2,4,1,W,8,2,pale)
if(v===2||S(yaw)>0)B(1,4,(D+48)/2,2,8,D+48,pale)
if(v===2||S(yaw)<0)B(W-1,4,D/2,2,8,D,pale)
if(v===2||C(yaw)<0){B((W+113)/2,4,D-1,W-113,8,2,pale);B(112,4,D+24,2,8,48,pale)}
A.forEach((a,i)=>{if(a.off)return;origin=a;device=i;let {w,d}=a;if(bad.has(i))B(0,.6,0,w,.2,d,0xba5434)
if(i===0){
 // 50 mm uprights, rear brace and a separate bar with sleeves and stops.
 for(const q of [-1,1]){
  const X=q*56
  B(X,3,0,6,5,115,frame)
  for(const p of [-1,1]){
   const Z=p*34
   B(X,3,p*56,7,6,5,black)
   B(X,99,Z,5,187,5,frame)
   B(X,12,Z,5.6,13,5.6,slate)
   for(let h=20;h<180;h+=5)B(X,h,Z+2.55,1.9,1.9,.18,0x080b0f)
   for(const h of [10,72,187])wheel(X+q*2.7,h,Z,1.3,1,steel)
   B(X,189,Z,5.7,11,6,slate)
   B(X,194.6,Z,5.8,.8,6,black)
  }
  B(X,189,0,5,5,68,frame)
  B(X,72,0,4,5,67,slate);B(X,74.8,0,4,.65,61,black)
  B(X,110,-34,6,16,6,black)
  B(X,111,-26,5,3,13,slate);B(X,113,-20,5,6,1.4,black)
  wheel(q*89,114,-22,2.5,42,steel)
  wheel(q*67,114,-22,3.8,3,chrome)
  wheel(q*109,114,-22,2.56,1.3,black)
  for(const t of [40,41,54])wheel(q*t,114,-22,1.55,.65,steel)
  link(X,6,-52,X,21,-34,4,4,slate)
 }
 B(0,6,-34,112,6,5,frame);B(0,188,-34,112,7,5,frame)
 B(0,188,-31.25,28,5,.65,slate)
 for(let j=0;j<3;j++)B(-6+j*6,188,-30.8,3,3,.6,chrome,-1,-.38)
 wheel(0,190,34,1.6,112,frame);wheel(0,114,-22,1.45,132,gold)
 for(const q of [-1,1])wheel(q*38,190,34,1.85,27,black)
}
if(i===1){
 // Separate stitched seat and back, ladder and hinge.
 B(0,23,0,6,7,111,frame)
 for(const q of [-1,1]){
  const z=q*54
  link(0,4,z,0,24,z*.73,6,6,frame)
  B(0,4,z,q<0?61:42,6,6,slate)
  for(const p of [-1,1]){
   B(p*(q<0?30:21),4,z,4,8,7,black)
   if(q<0)wheel(23*p,4,-60,4,5,black)
  }
 }
 for(const q of [-1,1])B(q*6,27,-25,2.4,6,53,slate)
 for(let j=0;j<6;j++)wheel(0,30,-46+j*7,1.2,12,steel)
 wheel(0,31,22,3.5,19,steel);wheel(10,31,22,2,2,orange)
 link(0,26,37,0,35,51,6,6,frame)
 link(0,6,54,0,10,64,3,3,slate)
 wheel(0,10,64,1,22,black)
 for(const [z,len] of [[-20,86],[43,35]]){
  B(0,35,z,21,3,len-3,frame)
  B(0,40,z,29,8,len,black)
  B(0,43.6,z,28,1.4,len-1,0x20262c)
  for(const q of [-1,1])B(q*14.55,41,z,.35,.45,len-2,steel)
 }
}
if(i===2||i===3){
 const echo=i===2,body=echo?frame:white,seatZ=echo?33:24,cy=echo?35:30
 // Stabilizers and transport wheels.
 for(const q of [-1,1]){
  const Z=q*(d/2-6),width=echo?59:q>0?60:34
  B(0,4,Z,width-3,6,7,echo?frame:black)
  for(const p of [-1,1]){
   B(p*(width/2-2),4,Z,4,8,8,black)
   if(q<0)wheel(p*12,4,Z-3,3,3,slate)
  }
 }
 if(echo){
  link(0,6,-63,0,6,63,7.6,5,frame)
  link(0,6,54,0,38,12,7,8,frame)
  link(0,6,-61,0,40,-32,7,7,frame)
  link(0,7,-4,0,41,-32,7,7,frame)
  // Open fan cage with blades, steel hub, spokes and belt cover.
  for(let j=0;j<10;j++){
   const u=j*Math.PI/5
   B(0,41+19*C(u),-32+19*S(u),10,25,4,slate,-1,0,u)
  }
  for(const q of [-1,1]){
   for(const r of [12,22,29,34.8])rim(q*8,41,-32,r,r>34?1.9:.62,black)
   for(let j=0;j<8;j++){
    const u=j*Math.PI/8
    B(q*8,41,-32,1,69,.65,black,-1,0,u)
   }
   link(q*15,41,-32,q*15,7,-53,4,4,frame)
   link(q*15,41,-32,q*15,7,-7,4,4,frame)
   B(q*8,7,-50,17,5,5,frame)
   B(q*8,7,-8,17,5,5,frame)
   wheel(q*22,41,-32,2.5,16,black)
   wheel(q*30,41,-32,2.6,.7,steel)
   const Y=121+q*4,Z=-22+q*13
   link(q*16,41,-32,q*23,86,-35,4,4,frame)
   link(q*23,86,-35,q*29,Y,Z,4,4,frame)
   link(q*29,Y,Z,q*29,Y+5,Z+25,4.4,4.4,black,true)
   wheel(q*17,41,-32,4,2,steel)
   link(q*15,42,-32,q*13,23,12,2.6,2.6,slate,true)
  }
  wheel(0,41,-32,5,34,slate)
  link(12,41,-32,12,35,12,4,12,black)
  link(0,10,7,0,92,-8,5,6,frame)
  link(0,90,-8,0,109,-21,4,4,slate)
  display(115,-22,21)
 }else{
  // Zwift Ride has a fixed front support and a direct-drive trainer.
  link(0,5,-62,0,78,-46,5.5,8,white)
  link(0,31,12,0,80,-46,7,9,body)
  link(0,78,-46,0,74,20,5,6,body)
  link(0,30,12,0,75,20,6,7,body)
  for(const q of [-1,1]){
   link(q*4,30,12,q*6,32,55,2.6,3,body)
   link(q*4,74,20,q*6,32,55,2.8,3,body)
   link(q*5,32,55,q*23,5,62,4,6,black)
   link(q*6,32,55,q*15,4,29,4,5,black)
  }
  B(0,4,29,34,5,7,black)
  wheel(0,31,52,15,18,black);wheel(-10,31,52,12,4,slate)
  wheel(-12.2,31,52,5,.6,steel);wheel(11,31,52,6,5,orange)
  link(10,40,12,10,36,52,1,1,slate)
  link(10,20,12,10,26,52,1,1,slate)
  B(0,90,-46,4,28,4,slate);B(0,82,-46,6,3,7,orange)
  B(0,103,-52,5,4,17,black);wheel(0,104,-58,1.8,42,black)
  for(const q of [-1,1]){
   const X=q*21
   link(X,104,-58,X,106,-64,3.5,3.5,black,true)
   link(X,106,-64,X,94,-64,3.5,3.5,black,true)
   link(X,94,-64,X,89,-58,3.5,3.5,black,true)
   link(X,89,-58,X,89,-46,3.5,3.5,black,true)
   oval(X,108,-63,5,10,7,frame);B(X,110,-59.6,3,1,1,orange)
  }
  B(0,106,-49,19,1.5,12,frame)
 }
 wheel(0,cy,12,echo?15:11,echo?21:15,black)
 for(const q of [-1,1]){
  wheel(q*10,cy,12,4,3,slate)
  link(q*12,cy,12,q*12,cy+q*12,12+q*12,2.4,3,steel)
  B(q*17,cy+q*12,12+q*12,12,2.6,9,black)
  B(q*17,cy+q*12,16.6+q*12,6,1,.6,orange)
 }
 if(echo)link(0,34,12,0,79,31,8,8,frame)
 B(0,85,seatZ,4,25,4,slate);B(0,77,seatZ,6,4,7,black)
 wheel(4,77,seatZ,2,4,echo?chrome:orange)
 B(0,97,seatZ,4,3,23,slate)
 oval(0,101,seatZ+5,echo?26:16,7,20,black)
 oval(0,101,seatZ-6,9,5,21,black)
}
if(i===4){
 const open=row(),Z=-d/2+27
 wheel(0,34,Z,24,17,frame)
 for(const q of [-1,1]){
  wheel(q*9,34,Z,21,1.5,black)
  wheel(q*10,34,Z,7,2,slate)
  rim(q*10,34,Z,20,1.1,steel)
  for(let j=0;j<9;j++)B(q*10,34,Z,.65,40,.75,slate,-1,0,j*Math.PI/9)
  link(q*9,35,Z,q*23,4,Z-5,4,5,frame)
  wheel(q*25,3,Z-7,3,4,black)
 }
 B(0,4,Z-4,60,6,6,frame)
 link(0,51,Z,0,84,Z+23,4,4,slate)
 link(0,84,Z+23,0,94,Z+37,3,4,frame)
 display(96,Z+38,16)
 link(0,45,Z,0,37,Z+49,8,7,frame)
 wheel(0,46,Z+38,1.8,43,black)
 for(const q of [-1,1]){
  B(q*10,29,Z+45,13,31,4,black,-1,0,-.55)
  B(q*10,30,Z+48,13,5,4,slate,-1,0,-.55)
 }
 if(open){
  B(0,23,26,10,9,183,frame);B(0,28,26,8,1,183,chrome)
  B(0,30,-12,14,4,22,slate);oval(0,34,-12,31,5,26,black)
  B(0,13,116,7,23,7,frame);B(0,4,116,37,6,6,black)
 }else{
  B(0,74,34,10,147,8,frame);B(0,74,29,8,147,1,chrome)
  B(0,60,27,15,20,4,slate);oval(0,60,22,30,26,7,black)
  B(0,4,34,37,6,8,black)
 }
}
if(i===5||i===9){
 const cols=i===5?7:(row()||w<100?3:5),count=i===5?14:5,rows=Math.ceil(count/cols)
 for(let j=0;j<count;j++){
  const num=Math.min(cols,count-Math.floor(j/cols)*cols)
  const X=(j%cols-(num-1)/2)*w/cols,Z=(Math.floor(j/cols)-(rows-1)/2)*d/rows
  const competition=i===5&&j<3
  const r=Math.min(w/cols*.46,d/rows*.46,competition?10.6:i===9?7.5+j*.48:10.1-(j%4)*.36)
  const paint=competition?[0x8796a2,0x457bc1,0xc3403b][j]:0x242b31
  const handle=competition?steel:black
  oval(X,r+.5,Z,2*r,1.93*r,2*r,paint)
  wheel(X,1.45,Z,r*.61,1.4,paint,2)
  wheel(X,r+.7,Z+r*.93,r*.33,1,competition?black:slate,1)
  for(const q of [-1,1]){
   link(X+q*r*.56,1.53*r,Z,X+q*r*.83,2.2*r,Z,3.3,3.3,handle,true)
   wheel(X+q*r*.79,2.09*r,Z,1.76,1,competition?paint:[0xe6b73a,0x638d76,0xc3403b][j%3],2)
  }
  rim(X,r*2.2,Z,r*.83,3.3,handle,7)
 }
}
if(i===6){
 // Plate trolley, four separate bumper plates, hexagonal trap bar and angled curl bar.
 for(const q of [-1,1]){
  B(-11,5,q*14,71,4,4,frame);B(-43,16,q*13,6,28,6,frame)
  wheel(-43,4,q*15,3.2,3,black,1)
 }
 for(let k=0;k<5;k++){
  const X=-35+15*k
  B(X,6,0,2,3,33,frame)
  for(const q of [-1,1])B(X,14,13*q,1.5,20,1.5,slate)
  B(X,24,0,1.5,1.5,27,slate)
  if(k<4){
   wheel(X+7,27,0,22,9,black)
   for(const p of [-1,1]){
    rim(X+7+p*4.5,27,0,19,1,slate)
    wheel(X+7+p*4.5,27,0,4,1,steel)
    wheel(X+7+p*5.1,27,0,2.5,.4,black)
   }
  }
 }
 B(35,12,0,21,3,3,slate);B(45,12,0,4,3,24,black)
 for(const q of [-1,1]){
  wheel(-43,94+q*66,0,2.45,47,steel,2)
  wheel(-43,94+q*41,0,3.2,4,chrome,2)
  B(-43,94,q*30,4,49,4,steel)
  for(const p of [-1,1])link(-43,94+p*24,q*30,-43,94+p*41,0,4,4,steel)
  link(-43,80,q*26,-43,108,q*26,3,3,slate,true)
 }
 for(const zz of [0,14])wheel(-43,18,zz,3.6,29,frame,2)
 for(const h of [26,119])wheel(-43,h,14,2.35,25,steel,2)
 for(let n=0;n<6;n++)link(-43,38+n*11,14+3*S(n*Math.PI/2),-43,49+n*11,14+3*S((n+1)*Math.PI/2),3,3,chrome,true)
}
if(i===7){
 // Hop-Sport: Außenmaße vorgegeben, Bauteilproportionen nach Foto.
 const sx=w/84,sz=d/46,frame=0x39393c,cap=0x19191c,red=0xc42235,bolt=0xd8d9dc
 const bar=(x:number,y:number,z:number,b:number,h:number,t:number,color=frame,roll=0,tilt=0)=>
  B(x*sx,y,z*sz,b*sx,h,t*sz,color,-1,roll,tilt)
 const legX=(y:number)=>25-11*(y-4)/60
 bar(0,2,-3,47,4,5)
 for(const side of [-1,1]){
  bar(side*25,2,0,4,4,44)
  for(const end of [-1,1])bar(side*25,2,end*22,4.4,4,2,cap)
  bar(side*legX(34),34,-3,4,Math.hypot(60,11*sx),4,frame,side*Math.atan2(11*sx,60))
  bar(side*24,4.25,-3,6,.5,10)
  for(const z of [-7,1])wheel(side*24*sx,4.8,z*sz,.85,.7,bolt,2)
  for(const y of [19,55]){
   const root=legX(y)+2
   wheel(side*(root+42)*sx/2,y,-3*sz,1.35,(42-root)*sx,frame)
   wheel(side*(root+.5)*sx,y,-3*sz,2.2,1.1*sx,cap)
   wheel(side*41.7*sx,y,-3*sz,1.36,.6*sx,cap)
   wheel(side*legX(y)*sx,y,-.4*sz,.83,1.6*sz,bolt,1)
  }
  bar(side*15.1,58.4,-.7,4.5,11.4,.65,red,side*Math.atan2(2*sx,11))
  bar(side*11.9,59,-.7,2.8,5.6,.6,red,side*.73)
  wheel(side*14.5*sx,60.9,-.15*sz,.82,.7*sz,bolt,1)
 }
 bar(0,62,-3,30,4.5,4)
 bar(0,61.8,-.7,30,4.8,.65,red)
 // Three open slots in the top comb and matching sockets in the base.
 bar(0,65,-3,29,1.2,3)
 bar(0,65.8,-1,31,.4,4)
 for(const x of [-13.5,-4.5,4.5,13.5])bar(x,65.8,-5.5,4,.4,5)
 for(const x of [-9,0,9])wheel(x*sx,4.09,-3*sz,1.7,.18,cap,2)
 // Inclined front tray with two open handholds and a retaining lip.
 const slope=.29
 const tray=(x:number,z:number,b:number,t:number)=>
  bar(x,6-z*S(slope),11+z*C(slope),b,.75,t,frame,0,slope)
 for(const q of [-1,1]){
  tray(0,q*5.4,45,4.8)
  tray(q*20.25,0,4.5,6)
  bar(q*21,3.8,9,1,4,11,frame,0,slope)
  for(const end of [-1,1])for(let n=0;n<6;n++){
   const z=n-2.5,gap=3-Math.sqrt(9-z*z)
   tray(q*10+end*(8-gap/2),z,gap,1.02)
  }
 }
 tray(0,0,4,6)
 bar(0,3.7,20.2,45,.6,4)
 bar(0,4.7,22,45,2.5,.6,cap)
}
if(i===8){
 const wire=0x242424,body=0x151515
 for(const q of [-1,1]){
  link(q*29,3,-12,q*29,3,12,2,2,body,true)
  link(q*29,3,-4,q*29,29,0,2,2,wire,true)
  wheel(28*q,29,0,2,4,body)
  for(const end of [-1,1])B(26*q,1.4,end*12,6,2.8,3,0x080808)
 }
 for(const end of [-1,1])wheel(0,3,end*12,1,58,wire)
 wheel(0,29,-7,8,12,body,1)
 for(let j=0;j<5;j++){
  const u=j*Math.PI*2/5
  B(13*C(u),29+13*S(u),0,20,9,2,0x202020,-1,u,.07)
 }
 for(const q of [-1,1]){
  rim(0,29,q*5,26,1.5,wire,4)
  for(let j=0;j<12;j++)B(0,29,q*5,.52,52,.52,wire,-1,j*Math.PI/12)
 }
 for(const r of [9,15,21])rim(0,29,5.4,r,.55,wire,4)
 for(let j=0;j<8;j++)B(26*C(j*Math.PI/4),29+26*S(j*Math.PI/4),0,1,1,10,body)
 wheel(0,29,5,5,3,body,1)
}

 })
 return shapes
}
