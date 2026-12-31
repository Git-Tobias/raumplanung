// Plan, GPU and offline view use this same module in centimetres. The boards
// run parallel to Z across all room subdivisions. No room photographs are used.
const boardWidth=20,boardLength=182,stoneSize=60
const boardStarts=[0,71,143,32,115,54,158,89,12,120,67,154,40,103,9,83]
const boardTones=[-3,5,-8,2,8,-2,4,-5,1,7,-4,3,-7,4,0,6]
const finishCache=new Map()
function surfaceField(kind){
 if(finishCache.has(kind))return finishCache.get(kind)
 const wood=kind==='boards',slate=kind==='slate'
 if(!wood&&!slate&&kind!=='paint')return null
 const {floor,sin,cos}=Math
 const n=wood?1024:slate?512:256
 const width=wood?boardWidth*boardStarts.length:slate?stoneSize*4:68
 const length=wood?boardLength*2:width
 const rgba=new Uint8ClampedArray(n*n*4)
 let seed=2179
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)-.5
 const grid=Float32Array.from({length:65536},rand)
 function noise(x,y){
  const i=floor(x),j=floor(y),a=x-i,b=y-j
  const u=(j&255)*256,v=((j+1)&255)*256,l=i&255,r=(i+1)&255
  return (grid[u+l]*(1-a)+grid[u+r]*a)*(1-b)+(grid[v+l]*(1-a)+grid[v+r]*a)*b
 }
 for(let x=0;x<n;x++){
  const u=x*width/n,row=floor(u/boardWidth),start=boardStarts[row],p=u%boardWidth
  for(let y=0;y<n;y++){
   const v=y*length/n,k=4*(y*n+x)
   let r,g,b
   if(wood){
    const t=(v+length-start)%length,id=row+16*floor(t/boardLength),q=t%boardLength
    const a=p-10+5*sin(52*id+2),c=(q-90+54*sin(7*id))*.49
    const knot=(id*7%13)<7?999:(a*a+c*c)*(.85+id%5*.53)
    const bend=(knot<90?5*a/(knot+4):0)
    const figure=p+bend+noise(u*.15,q*.036+id*8)*1.12+.48*sin(q*.063+id)
    const cut=figure+id*31,ray=noise(cut*2.7,q*.16)
    const ring=sin(figure*5.2+noise(cut*.26,q*.037)*5)
    let shade=boardTones[row]+(id>=16?4:-3)*sin(id*13)
     +noise(cut*.42,q*.037)*13+ray*16+ring*3.1+rand()*10
    if(knot<38)shade-=(1-knot/38)*(14+14*sin(knot*1.6)+86/(1+knot))
    if(p<.19||q<.24)shade-=24
    else if(p<.35||q<.45)shade+=7
    r=191+shade;g=143+shade*1.05;b=104+shade+2.6*cos(id)
   }else if(slate){
    const shade=noise(u*.06,v*.06)*9+noise(u*.18,v*.18)*5+noise(u*.7,v*.7)*3+rand()*3
     +3*sin(floor(u/stoneSize)*3+floor(v/stoneSize)*5)
     +(x%128===0||y%128===0?11:0)
    r=37+shade;g=36+shade;b=38+shade
   }else{
    const tooth=grid[y*256+x]*12+noise(u*1.9,v*1.9)*10+rand()*4
    r=245+tooth;g=242+tooth;b=236+tooth
   }
   rgba[k]=r;rgba[k+1]=g;rgba[k+2]=b;rgba[k+3]=255
  }
 }
 const field={rgba,n,width,length,paint:kind==='paint',slate}
 finishCache.set(kind,field)
 return field
}
// SVG uses the same local axes as the models. All textures are self-contained.
// Fixed contact shading in plan coordinates. A single shared lookup keeps
// the floor edges soft with both renderers, including the offline walkthrough.
let contactField
function edgeField(){
 if(contactField)return contactField
 const n=512,unit=Math.max(W,D)/n,bytes=new Uint8Array(n*n).fill(255)
 for(const [x,z,w,d] of walls.concat(windows2,heating)){
  const a=(x-leftEdge)/px,b=(z-topEdge)/px,e=a+w/px,f=b+d/px
  const side=Math.min(10,Math.min(w,d)/px*.55)
  for(let j=Math.max(0,Math.floor((b-40)/unit));j<Math.min(n,(f+40)/unit);j++){
   const dz=Math.max(b-(j+.5)*unit,(j+.5)*unit-f,0)
   for(let i=Math.max(0,Math.floor((a-40)/unit));i<Math.min(n,(e+40)/unit);i++){
    const dx=Math.max(a-(i+.5)*unit,(i+.5)*unit-e,0)
    const v=Math.sqrt(dx*dx+dz*dz)
    bytes[j*n+i]=Math.min(bytes[j*n+i],255-55*Math.exp(-v/side)-48*Math.exp(-v/15))
   }
  }
 }
 return contactField={n,unit,bytes}
}
// A repeatable 25 cm swatch. Two offset rows of wool loops alternate with
// a finer recessed weft. Generate once for the offline and WebGL renderers.
let woolSample
function woolWeave(){
 if(woolSample)return woolSample
 const n=256,rgba=new Uint8Array(n*n*4)
 let seed=12776
 const random=()=>((seed=seed*16807%2147483647)/2147483647)-.5
 for(let y=0;y<n;y++){
  const row=y>>3,dy=(y%8-3.5)/4,shift=(row%2)*4
  for(let x=0;x<n;x++){
   const k=(y*n+x)*4,cell=(x+shift)%256
   const dx=(cell%8-3.5)/4,thread=Math.sin((cell>>3)*77+row*27)
   const ridge=1-Math.min(1,dx*dx+dy*dy*(row%2?1.26:.87))
   const tone=Math.min(255,154+ridge*94+thread*15+random()*32+(row%2?0:12))
   rgba[k]=tone;rgba[k+1]=tone;rgba[k+2]=Math.max(0,tone-4);rgba[k+3]=255
  }
 }
 return woolSample={rgba,n}
}
