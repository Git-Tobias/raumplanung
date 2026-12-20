// Eingabe und alte Speicherstände in cm. Szenengraph in Metern, Y nach oben.
type Item = {name:string,x:number,z:number,r:number,w:number,d:number,off:boolean,info:string}
type Bounds = [number,number,number,number]
type Surface = {color:number,metalness:number,roughness:number}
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
  const metal=[0xa9bbc0,0xfbb64c,0x354249,0xc58b57,0x39393c,0xc42235,0xd8d9dc].includes(color)
  shapes.push({device,axis,roll,tilt,angle:-u,x:((origin?.x??0)+x*C(u)-z*S(u))/100,y:y/100,z:((origin?.z??0)+x*S(u)+z*C(u))/100,
   w:Math.max(.001,Math.abs(w)/100),h:Math.max(.001,Math.abs(h)/100),d:Math.max(.001,Math.abs(d)/100),
   surface:{color,metalness:metal?.67:.04,roughness:metal?.37:.81}})
 }
 function wheel(x:number,y:number,z:number,r:number,w:number,col:number,axis=0){B(x,y,z,2*r,w,2*r,col,axis)}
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
A.forEach((a,i)=>{if(a.off)return;origin=a;device=i;let {w,d}=a;B(0,.6,0,w,.2,d,bad.has(i)?0xba5434:0x435155)
if(i==0){for(let q of [-1,1]){B(q*56,4,0,6,7,d);B(q*56,190,0,5,7,70);for(let j of [-33,33]){B(q*56,98,j,5,194,5);for(let h=15;h<185;h+=8)B(q*56,h,j+2.6,2,2,.4,ink)}B(0,191,q*33,114,4,4);B(q*56,110,-27,6,6,15,steel);B(q*56,69,0,3,4,67,steel);wheel(q*87,114,-22,2.6,45,steel)}B(0,114,-22,130,3,3,gold);B(0,5,-50,114,6,5)}
if(i==1){B(0,39,-18,28,8,86,ink);B(0,39,45,28,8,34,ink);B(0,32,0,6,7,120);for(let j of [-53,53]){B(0,18,j,6,32,6);B(0,4,j,w,6,6,steel)}}
if(i==2||i==3){let color=i==3?pale:ink;for(let q of [-1,1])B(0,4,q*(d/2-6),w,7,8);B(0,11,0,8,10,d-10,color);B(0,48,29,6,90,7,color);B(0,94,30,22,6,27,ink);B(0,67,-33,6,109,6,color);B(0,77,0,6,8,65,color);B(0,109,-31,47,5,5);wheel(0,32,9,16,10,ink);wheel(0,i==2?42:25,i==2?-32:47,i==2?36:20,16,ink);for(let q of [-1,1]){B(15*q,30+q*12,9,14,4,9,steel);B(q*(i==2?28:20),i==2?78:106,-30,4,i==2?94:9,5);B(q*(i==2?28:20),i==2?123:110,-26,5,5,24,ink)}B(0,122,-32,21,14,4,steel)}
if(i==4){wheel(0,34,-d/2+27,25,20,ink);B(0,18,-d/2+27,8,32,9);B(0,4,-d/2+27,60,6,7);B(0,59,-d/2+46,5,55,5);B(0,86,-d/2+46,18,14,4,steel);if(row()){B(0,25,22,10,9,d-45,steel);B(0,34,-7,31,8,26,ink);B(0,13,116,6,25,6);B(0,4,116,37,5,6)}else{B(0,69,32,10,137,9,steel);B(0,65,21,30,27,9,ink);B(0,5,30,55,7,12)}}
if(i==5||i==9){let two=i==5||row(),n=i==5?7:two?3:5;for(let j=0;j<(two?2:1);j++)for(let k=0;k<n-(i==9?j:0);k++){let X=w*((k+.5)/n-.5),Z=two?(j-.5)*d/2:0,r=i==9?8:10.5;wheel(X,r+1,Z,r,17,i==5&&j==0&&k<3?[0x82919c,0x528cc3,0xda6545][k]:ink,1);B(X,r+16,Z,15,3,4,mint);for(let q of [-6,6])B(X+q,r+11,Z,3,11,4,ink)}}
if(i==6){for(let q of [-1,1]){B(-11,5,q*14,71,4,4,ink);B(-43,16,q*13,6,28,6,ink);wheel(-43,4,q*15,3.2,3,ink,1)}
for(let k=0;k<5;k++){let X=-35+15*k;B(X,6,0,2,3,33);for(let q of [-1,1])B(X,14,13*q,1.5,20,1.5);B(X,24,0,1.5,1.5,27);if(k<4)wheel(X+7,27,0,22,8,ink)}
B(35,12,0,21,3,3);B(45,12,0,4,3,24);B(-43,28,0,4,48,4,steel);B(-43,160,0,4,48,4,steel);for(let q of [-1,1]){B(-43,94,q*30,4,85,4,steel);B(-43,94+q*42,0,4,4,62,steel);B(-43,94+q*42,0,5,5,5,steel)}B(-43,17,0,6,28,6,ink);B(-43,63,13,4,118,4,steel);for(let k=0;k<4;k++)B(-43,47+k*14,13+(k%2?2:-2),4,14,5,steel)}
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
if(i==8){B(0,2,0,w,3,d,0x151515);wheel(0,29,0,27,12,0x191919,1);wheel(0,29,0,25,14,0x080808,1);for(let j=-22;j<=22;j+=4)B(j,29,8,1,2*Math.sqrt(625-j*j),1,0x242424)}

 })
 return shapes
}
