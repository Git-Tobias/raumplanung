const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0]
const db=new Map(),noop=()=>{}
function run(test,preview=false,program=src){
const els={},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:g=>{if(preview)fs.writeFileSync('check.rgba',g.data)}},{get:(o,k)=>o[k]||noop})
for(const m of html.matchAll(/\bid=(?:"([^"]+)"|([a-zA-Z0-9]+))/g)){
 const id=m[1]||m[2]
 els[id]={style:{setProperty:noop},children:[],dataset:{},addEventListener:noop,selectedIndex:0,clientWidth:preview?650:375,clientHeight:preview?650:310,getContext:()=>ctx,setAttribute:noop,showModal:noop,close:noop,value:id==='hour'?13:1}
}
els.pad.children=[...'wasd'].map(key=>({dataset:{key}}));els.presets.children=[{},{},{}]
const env={localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},window:{addEventListener:noop},requestAnimationFrame:noop,document:{querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({}),getElementById:k=>{assert(els[k],k);return els[k]}},location:{href:'https://example.test/',hash:''},assert,console,structuredClone,TextEncoder,TextDecoder,Response,Blob,CompressionStream,DecompressionStream,atob,btoa,alert:console.log,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop}
return vm.runInNewContext(program+';\n'+test,env)
}
async function test(){
assert.doesNotMatch(html,/structureFields|morePart|rotatePart|dropPart|Bauteil wählen/)
run(`
assert.equal(doors.length,5)
assert.equal(doorAreas.length,5)
assert(!doors.some(([x,z])=>x===1013&&z===575))
for(let u=954;u<=1012;u++){
 assert(!free((u-leftEdge)/px,(580-topEdge)/px),'alte Tür beim Rundgang geschlossen')
 assert(inside(u,580,walls),'durchgehende Wand im Plan')
}
assert(free((812-leftEdge)/px,(515-topEdge)/px),'Flur zum Bad')
assert(free((748-leftEdge)/px,(580-topEdge)/px),'Flur zum Schlafzimmer')
for(const high of [true,false]){
 const parts=building(high,0,false)
 assert.equal(parts,building(high,0,false))
 assert(parts.some(s=>s.h>=(high?2.89:.43)&&Math.abs(s.x-(983-leftEdge)/px/100)<s.w/2&&Math.abs(s.z-(580-topEdge)/px/100)<s.d/2))
}
for(let finish=0;finish<4;finish++){
 const layer=structureSvg(finish)
 assert(!/NaN|undefined/.test(layer))
 for(const [,name] of layer.matchAll(/url\\(#([^)]+)\\)/g))assert(layer.includes('id="'+name+'"'))
 assert.equal((layer.match(/stroke-dasharray="3 2"/g)||[]).length,doors.length)
}
const prev=JSON.parse(state())
delete prev.planId
prev.doors=[[1013,575,-59,0,0,-55]];prev.walls=[];prev.windows2=[]
prev.items[0].x+=20;prev.items[1].off=true;prev.light=[2,10,1]
assert(checkPlan(prev))
assert(!checkPlan({...prev,planId:'anderes-haus'}))
applyState(prev)
assert.equal(items[0].x,prev.items[0].x)
assert(items[1].off)
assert.equal(lightState().join(','),'2,10,1')
assert.equal(doors.length,5)
assert(!('doors' in JSON.parse(state())))
assert(!('walls' in JSON.parse(state())))
const oldPlan=draft(prev)
additions.push({id:'muster',k:5,x:300,z:400,r:2})
const updated=draft(oldPlan)
assert.equal(updated.items.length,oldPlan.items.length+1)
updated.items.at(-1).off=true
assert(draft(updated).items.at(-1).off)
assert.equal(draft(updated).items.length,updated.items.length)
additions.pop()
for(let k=0;k<catalog.length;k++)for(let r=0;r<4;r++){
 const a={...makeItem(k,300,300),r}
 const [,,width,depth]=footprint(a)
 assert.equal(width,(r%2?a.d:a.w)*px)
 assert.equal(depth,(r%2?a.w:a.d)*px)
 const shapes=[]
 furniture(shapes,a,7)
 assert(shapes.length>=3&&shapes.every(s=>s.device===7&&s.w>0&&s.d>0&&s.h>0&&[s.x,s.y,s.z,s.w,s.h,s.d,s.angle,s.tilt,s.roll].every(Number.isFinite)),a.name)
 const svg=symbol(a,42)
 assert(svg.includes('rotate('+90*r+')')&&!/NaN|undefined/.test(svg),a.name)
}
const print={}
window.print=()=>{}
$('paper').value=60
map.style.setProperty=(key,val)=>print[key]=parseFloat(val)
$('print').onclick()
assert(Math.abs(print['--paperWidth']-9320/px/60)<1e-6)
assert(print['--paperWidth']<194&&print['--paperHeight']<240)
window.onafterprint()
`)
// An unrelated address must work with a different scale, no gym and no access to the first plan's slots.
const alternate=src.slice(0,src.indexOf('const planId ='))+`
const planId='test-address',planNumber='Test',planNote='',px=1,H=260
const zones=[{name:'Raum',area:'12',parts:[[20,30,300,400]],label:[150,200],finish:'living',color:'#ffffff',start:[150,250,0]}]
const walls=[[10,20,320,10],[10,430,320,10],[10,30,10,400],[320,30,10,400]]
const windows2=[],doors=[],suggestions=[[1]],additions=[]
function furnished(){return [makeItem(1,150,240)]}
`+src.slice(src.indexOf('const leftEdge ='))
run(`
assert.equal(items.length,1);assert.equal(gymZone,-1)
assert.equal(W,320);assert.equal(D,420)
assert(checkPlan(JSON.parse(state())))
assert(slotKey().startsWith('test-address.'))
assert($('panel').hidden)
walk(0);assert(free(x,z));assert.equal(x,140);assert.equal(z,230)
assert(triangles.length>0)
`,false,alternate)
assert(!html.includes('id=gym>'));assert(html.includes('id=plan>Grundriss<'))
run(`
assert(checkPlan(JSON.parse(state())))
assert.equal(items.filter(o=>!o.off&&o.gym!==undefined).length,10)
assert.equal(items.filter(o=>!o.off&&whichRoom(o)===1&&o.gym===undefined).length,0)
assert(!map.innerHTML.includes('NaN'));assert(map.innerHTML.includes('RowErg'))
assert(symbol(items.find(o=>o.gym===8),0).includes('#141414'))
assert(graph({A:gymArray(items),...gymSize,rowing:false}).filter(s=>s.device===8&&s.y>.01).every(s=>s.surface.color<=0x242424))
$('level').onchange({target:{value:'1'}});assert.equal(zone,1);$('erg').onclick();assert(erg().assembled)
$('space').onclick();assert(triangles.length>2000);$('walk').onclick();assert.equal(v,2)
const targets=[]
for(let i=0;i<zones.length;i++){walk(i);targets.push([x,z]);assert(free(x,z),'Startpunkt '+i)}
const visited=new Set(),queue=[[380,584]]
for(let n=0;n<queue.length;n++){
 const [u,b]=queue[n]
 for(const [i,j] of [[4,0],[0,4],[-4,0],[0,-4]]){
  const k=(u+i)*2000+b+j;if(visited.has(k))continue
  if(free((u+i-144)/px,(b+j-121)/px)){visited.add(k);queue.push([u+i,b+j])}
 }
}
for(const [i,[u,b]] of targets.entries())assert(queue.some(([a,c])=>Math.abs(a-144-u*px)<5&&Math.abs(c-121-b*px)<5),'Raum '+i+' nicht erreichbar')
$('plan').onclick();$('ruler').onclick();mark=[[0,0],[82.5,0]];assert(overlays().includes('100,0 cm'))
$('plan').onclick();focus(4);choose(9);assert.equal(whichRoom(get()),4)
$('turn').onclick();assert.equal(get().r,1)
$('move').onchange({target:{value:'0'}});assert.equal(whichRoom(get()),0)
$('remove').onclick();assert(items.at(-1).off)
$('removed').onclick({target:{closest:()=>({dataset:{restore:String(items.length-1)}})}});assert(!get().off)
$('undo').onclick();assert(items.at(-1).off)
duplicate('Test',JSON.parse(state()));$('erg').onclick();assert(!erg().assembled)
switchProfile(0,0);assert(erg().assembled)
for(let k=0;k<catalog.length;k++)choose(k)
assert(checkPlan(JSON.parse(state())))
assert(apartmentGraph(items,true).every(s=>[s.w,s.h,s.d,s.x,s.y,s.z,s.angle].every(Number.isFinite)))
`)
await run(`(async()=>{
assert(erg().assembled)
const a=JSON.parse(state()),b=JSON.parse(state()),c=JSON.parse(state())
b.items[0].x++;c.items[1].z++;assert.equal(combine(a,b,c).items[0].x,b.items[0].x)
c.items[0].x--;assert.equal(combine(a,b,c),null)
const link=await encodePlan(state());assert(checkPlan(await decodePlan(link)));console.log('Link chars',link.length)
})()`)
db.clear()
run(`const old=stock(1);old[0].x=232;storeLocal(prefix+1,[old,362,324,290,1]);storeLocal('flat.v1.0',furnished());storeLocal(prefix+'active',1)`)
run(`assert.equal(versions().length,2);assert.equal(variant,1);assert(erg().assembled);assert(Math.abs(gymArray(items)[0].x-232)<1e-6)`)
run(`let renders=0,released=0,allocated=0
class Mock{
 constructor(geometry,material,count){
  allocated++
  this.geometry=geometry;this.material=material;this.instanceMatrix={count};this.instanceColor={}
  this.color=this.repeat=this.position=this.rotation=this.scale=this.target=this
  this.shadowMap={};this.shadow={camera:this,mapSize:this,dispose:()=>{}}
 }
 setColorAt(){} setHex(){return this} setRGB(){} set(){return this} copy(){return this} add(){return this} sub(){return this}
 addScaledVector(){return this} rotateX(){} rotateZ(){} updateMatrix(){} setMatrixAt(){}
 computeBoundingSphere(){} updateProjectionMatrix(){} remove(){} lookAt(){} setSize(){}
 fromEquirectangular(){return this} render(){renders++} dispose(){released++}
}
const mock=new Proxy({},{get:()=>Mock})

gpu=createView(mock,Mock,$('gl'));overview();assert(gpu&&renders)
const allocatedBefore=allocated;drawFlat();assert.equal(allocatedBefore,allocated);overview();assert.equal(allocatedBefore,allocated)
walk(1);assert(gpu);gpu.dispose();assert(released>5)
`)
console.log('OK · Türkorrektur, Planwechsel, 38 Möbel, Geräte, Druck, 3D, Rundgang, Varianten, Migration, Links, Konflikte')
}
test().catch(e=>{console.error(e);process.exitCode=1})
