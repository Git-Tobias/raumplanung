const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0]
const db=new Map(),noop=()=>{}
function run(test,preview=false){
const els={},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:g=>{if(preview)fs.writeFileSync('check.rgba',g.data)}},{get:(o,k)=>o[k]||noop})
for(const m of html.matchAll(/\bid=(?:"([^"]+)"|([a-zA-Z0-9]+))/g)){
 const id=m[1]||m[2]
 els[id]={style:{setProperty:noop},children:[],dataset:{},addEventListener:noop,selectedIndex:0,clientWidth:preview?650:375,clientHeight:preview?650:310,getContext:()=>ctx,setAttribute:noop,showModal:noop,close:noop,value:id==='hour'?13:1}
}
els.pad.children=[...'wasd'].map(key=>({dataset:{key}}));els.presets.children=[{},{},{}]
const env={localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},window:{addEventListener:noop},requestAnimationFrame:noop,document:{querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({}),getElementById:k=>{assert(els[k],k);return els[k]}},location:{href:'https://example.test/',hash:''},assert,console,structuredClone,TextEncoder,TextDecoder,Response,Blob,CompressionStream,DecompressionStream,atob,btoa,alert:console.log,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop}
return vm.runInNewContext(src+';\n'+test,env)
}
async function test(){
assert(!html.includes('id=gym>'));assert(html.includes('id=plan>Grundriss<'))
run(`
assert(checkPlan(JSON.parse(state())))
assert.equal(items.filter(o=>!o.off&&o.gym!==undefined).length,10)
assert.equal(items.filter(o=>!o.off&&whichRoom(o)===1&&o.gym===undefined).length,0)
assert(!map.innerHTML.includes('NaN'));assert(map.innerHTML.includes('RowErg'))
assert(symbol(items.find(o=>o.gym===8),0).includes('#141414'))
assert(graph({A:gymArray(items),W:362,D:324,H:290,rowing:false},1,0,new Set()).filter(s=>s.device===8&&s.y>.01).every(s=>s.surface.color<=0x242424))
$('level').onchange({target:{value:'1'}});assert.equal(zone,1);$('erg').onclick();assert(erg().assembled)
$('space').onclick();assert(triangles.length>2000);$('walk').onclick();assert.equal(v,2)
const targets=[]
for(let i=0;i<6;i++){walk(i);targets.push([x,z]);assert(free(x,z),'Startpunkt '+i)}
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
$('morePart').onclick();$('rotatePart').onclick();$('dropPart').onclick()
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
  this.geometry=geometry;this.material=material;this.instanceMatrix={count}
  this.color=this.repeat=this.position=this.rotation=this.scale=this.target=this
  this.shadowMap={};this.shadow={camera:this,mapSize:this,dispose:()=>{}}
 }
 setRGB(){} set(){return this} copy(){return this} add(){return this} sub(){return this}
 addScaledVector(){return this} rotateX(){} rotateZ(){} updateMatrix(){} setMatrixAt(){}
 computeBoundingSphere(){} updateProjectionMatrix(){} remove(){} lookAt(){} setSize(){}
 fromEquirectangular(){return this} render(){renders++} dispose(){released++}
}
const mock=new Proxy({},{get:()=>Mock})

gpu=createView(mock,Mock,$('gl'));overview();assert(gpu&&renders)
const allocatedBefore=allocated;drawFlat();assert.equal(allocatedBefore,allocated)
walk(1);assert(gpu);gpu.dispose();assert(released>5)
`)
console.log('OK · Grundriss, Geräte, 3D, Rundgang, Bauteile, Varianten, Migration, Link, Konflikte')
}
test().catch(e=>{console.error(e);process.exitCode=1})
