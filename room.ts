// Eingabe und alte Speicherstände in cm. Szenengraph in Metern, Y nach oben.
type Item = {name:string,x:number,z:number,r:number,w:number,d:number,off:boolean,info:string}
type Bounds = [number,number,number,number]
type Room = {W:number,D:number,H:number,A:Item[],rowing:boolean}
function bounds(a:Item,w=a.w,d=a.d,dx=0,dz=0):Bounds{
 const u=a.r*Math.PI/2
 if(a.r%2)[w,d]=[d,w]
 return [a.x+dx*Math.cos(u)-dz*Math.sin(u)-w/2,a.z+dz*Math.cos(u)+dx*Math.sin(u)-d/2,w,d]
}
function hit([x,y,w,d]:Bounds,[X,Y,B,T]:Bounds){return x<X+B&&X<x+w&&y<Y+T&&Y<y+d}
function collisions({A,W,D,rowing}:Room, within?:(r:Bounds)=>boolean){
 const parts=A.map((a,i)=>[bounds(a),...(i===0?[bounds(a,220,5,0,-22)]:i===4&&rowing?[bounds(a,122,274)]:[])])
 const bad=new Set<number>(),issues:string[]=[]
 A.forEach((a,i)=>{
  if(a.off)return
  if(parts[i].some(r=>within?!within(r):r[0]<0||r[1]<0||r[0]+r[2]>W||r[1]+r[3]>D)){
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
