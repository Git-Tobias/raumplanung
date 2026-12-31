// Centimetres from the left corner of the entrance to the shower. The bathroom
// tiles run continuously underneath. Only the linear drain breaks the surface.
function builtInShower(out:Shape[],layout:ShowerLayout,high:boolean,walk:boolean){
 const {x,z,front,depth,width,door,height,hinge,split,drain,head}=layout
 const chrome=0xa9bbc0,brushed=0x75888c,bright=0xe6eeee,ink=0x384950,edge=0x71acb4
 const h=high?height:44
 function part(u:number,v:number,y:number,w:number,d:number,t:number,c:number,axis=-1,kind?:TextureKind,tilt=0,roll=0){
  out.push(shape(-1,x+px*u,z+px*v,y,w,d,t,c,0,axis,kind,tilt,roll))
 }
 // A slotted stainless channel. No plinth, curb or raised shower tray.
 const length=width*.56
 part(drain,width/2,.08,6,length,.06,brushed)
 part(drain,width/2,.13,5.3,length-.8,.05,ink)
 part(drain,width/2,.17,3.8,length-2,.04,chrome)
 for(let j=-5;j<=5;j++)part(drain,width/2+j*length/12,.205,1.3,3.8,.035,ink)
 // Continuous left pane, wall channel, bottom clips and polished edges.
 part(front,split/2,h/2,.9,split-.6,h-1,0xace2e9,-1,'clearGlass')
 part(front,1.25,h/2,2.4,2.5,h,chrome)
 part(front,split-.4,h/2,1.05,.55,h,edge)
 part(front,split/2,h-.35,1.08,split,.7,edge)
 part(front,split/2,.55,1.1,split,1,brushed)
 for(const i of [.16,.84])part(front,split*i,1.85,3.1,4.6,3.7,chrome)
 // The right glass leaf opens into the shower along the bedroom wall.
 // In the cutaway and walkthrough the leaf matches the opening arc in plan.
 const open=walk||!high
 function leaf(l:number,offset:number,y:number,w:number,d:number,t:number,c:number,kind?:TextureKind){
  if(open)part(front+l,hinge+offset,y,w,d,t,c,-1,kind)
  else part(front+offset,hinge-l,y,d,w,t,c,-1,kind)
 }
 leaf(door/2,0,h/2+.5,door-1,.85,h-2,0xb6e5ec,'clearGlass')
 for(const v of [1.1,h-.5])leaf(door/2,0,v,door-.4,1.15,.85,edge)
 for(const u of [.55,door-.55])leaf(u,0,h/2,.6,1.05,h-1,edge)
 for(const y of [h*.17,h*.83]){
  part(front,hinge+2.5,y,3.5,5,7,brushed)
  part(front,hinge,y,2.6,2.6,7.6,chrome,2)
  leaf(2.6,0,y,5,2.4,6,chrome)
  leaf(3,0,y,1,2.6,1,ink)
 }
 const grip=high?104:25
 for(const sign of [-1,1]){
  for(const y of [grip-9,grip+9])leaf(door-7,1.8*sign,y,2.1,3.5,2.15,chrome)
  leaf(door-7,3.1*sign,grip,1.9,1.7,21,brushed)
  leaf(door-7.35,3.9*sign,grip,.55,.3,20,bright)
 }
 if(!high)return
 // Shower riser, thermostatic mixer and rain head on the solid left wall.
 for(const y of [111,198]){
  part(head,1,y,5,5,2,brushed,1)
  part(head,4,y,2.5,2.5,6,chrome,1)
 }
 part(head,7,161,2.6,2.6,111,chrome,2)
 part(head,23,216,2.6,2.6,34,chrome,1)
 part(head,39,212.5,2.7,2.7,8,brushed,2)
 part(head,39,208.3,23,23,1.8,chrome,2)
 part(head,39,207.3,21.5,21.5,.4,ink,2)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  part(head+8*Math.cos(a),39+8*Math.sin(a),207,.85,.85,.4,bright,2)
 }
 part(head,7,106,4.5,4.5,29,chrome,0)
 for(const sign of [-1,1]){
  part(head+sign*7.5,3.5,106,4,4,7,brushed,1)
  part(head+sign*12,7,106,5,5,5,brushed,0)
  part(head+sign*9.5,7,106,5.05,5.05,.65,sign<0?0x688dbc:0xbb6558,0)
 }
 // Handset on a slider and a flexible hose, connected segment by segment.
 part(head-4,7,154,10,3.8,4,brushed)
 part(head-9,7,157,2.5,2.5,19,chrome,2)
 part(head-9,7,169,9,9,3,chrome,1)
 part(head-9,8.6,169,7.7,7.7,.45,ink,1)
 let u=head+4,y=104
 for(let j=1;j<=16;j++){
  const a=j/16,next=head+4-13*a+7*Math.sin(2*a*Math.PI),v=104+44*a-66*Math.sin(a*Math.PI)
  part((u+next)/2,7,(y+v)/2,1.45,1.45,Math.hypot(next-u,v-y)+.2,brushed,6,undefined,0,-Math.atan2(next-u,v-y))
  u=next;y=v
 }
}
