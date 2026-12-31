// Profiles measured visually against the published envelopes. Lathe and
// offline tessellation use the same normalized radial and vertical axes.
const lampProfiles:Record<number,Corner[]>={
 // SETAGO: low mushroom dome with a rolled lip.
 14:[[0,-.5],[.49,-.5],[.5,-.485],[.485,-.39],[.45,-.18],[.415,.04],[.377,.21],[.33,.33],[.27,.414],[.193,.466],[.1,.494],[0,.5]],
 // VARMBLIXT: the glass curls back into an open centre.
 15:[[.19,-.5],[.31,-.5],[.39,-.45],[.449,-.35],[.486,-.2],[.5,-.035],[.495,.102],
  [.475,.245],[.434,.367],[.385,.455],[.321,.5],[.27,.489],[.223,.459],[.186,.386],
  [.151,.27],[.131,.115],[.13,-.09],[.145,-.31],[.19,-.5]],
 // Faceted stoneware foot and hollow tapered linen shade.
 16:[[0,-.5],[.205,-.5],[.226,-.477],[.38,-.228],[.49,-.018],[.5,.025],[.477,.076],
  [.383,.205],[.27,.312],[.195,.375],[.211,.468],[.203,.5],[0,.5]],
 17:[[.489,-.5],[.5,-.5],[.279,.5],[.269,.5],[.489,-.5]]
}
function tableLight(out:Shape[],a:Furn,index:number,lift:number,color:number){
 const [, ,W,D,H]=catalog[a.k],angle=a.r*Math.PI/2,brass=0xb78a4c
 function round(lo:number,hi:number,diam:number,c:number,axis=10,map?:TextureKind,z=0){
  const v=z*a.d/D
  out.push(shape(index,a.x-px*v*Math.sin(angle),a.z+px*v*Math.cos(angle),
   lift+(lo+hi)*a.h/(2*H),diam*a.w/W,diam*a.d/D,(hi-lo)*a.h/H,c,-angle,axis,map))
 }
 const warm=a.lit?0xffe6bc:0xf9f6f0
 if(a.k===setago){
  round(0,.15,13.2,0x263444)
  round(.15,2.1,14.1,0x44576a,10,'enamel')
  round(2.1,2.22,14,0x51677e)
  round(2.22,12.85,7,color,10,'splash')
  round(5.5,6.6,1.08,brass,3,'steel',3.65)
  round(12.55,12.8,16.9,warm)
  round(12.8,22,18,warm,14,a.lit?'opal':'enamel')
 }else if(a.k===varmblixt){
  round(0,.3,22,0x4c352d)
  round(.3,.84,25,0xaa5927)
  round(.84,11,30,color,15,a.lit?'amber':'splash')
 }else{
  round(0,13.1,17.4,color,16,'clay')
  round(13,13.45,3.8,0xcbbb9e)
  round(13.45,16.5,1.8,brass)
  round(16.4,18,3.4,0xdbcab0)
  round(17.2,23.5,5.5,warm,3)
  round(14.5,27,24,warm,17,a.lit?'linenLight':'weave')
 }
}
