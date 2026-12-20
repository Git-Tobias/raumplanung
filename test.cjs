const entry=require('fs').existsSync('index.html')?'index.html':'Homegym.html'
const vm=require("vm"),src=require("fs").readFileSync(entry,"utf8").split("<script>")[1].split("</script>")[0]
const db=new Map,noop=()=>{}
function run(test,source=src){
const els={},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>o[k]||noop})
const env={localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},window:{addEventListener:noop},requestAnimationFrame:noop,document:{querySelectorAll:()=>[],createElement:()=>({}),getElementById:k=>els[k]??={style:{},addEventListener:noop,selectedIndex:0,clientWidth:375,clientHeight:320,getContext:()=>ctx,setAttribute:noop,append:noop,appendChild:noop,showModal:noop,close:noop}},assert:require('assert'),console}
vm.runInNewContext(source+'\n'+test,env)
}
run("assert(active===0&&valid(snapshot()));obj().x=112;W=432;edit();activate(1);assert(W===362&&active===1);$('layout').selectedIndex=1;preset();D=510;obj().z=123;edit();settingsOpen();$('n1').value='Test';$('names').onsubmit({preventDefault(){}});activate(0);assert(W===432&&obj().x===112&&D===324);activate(1);assert(obj().z===123&&D===510&&W===362)")
run("assert(active===1&&D===510&&obj().z===123&&labels[1]==='Test');activate(0);assert(W===432&&obj().x===112);mode(0);mode(1);mode(2);assert(!valid([]));assert(valid(JSON.parse(JSON.stringify(snapshot()))))")
db.set('tobiGym02',db.get('gym.profiles.0'));db.delete('gym.profiles.0')
run('assert(W===432&&obj().x===112)')
run("for(let i=0;i<3;i++){ $('layout').selectedIndex=i;preset();for(let j of [1,2]){mode(j);for(let y of [-2,-1,1,2]){yaw=y;draw();assert(shapes.length>10);assert(shapes.every(s=>[s.w,s.h,s.d,s.x,s.y,s.z,s.surface.color].every(Number.isFinite)))}}}assert(snapCm(18,5)===20)")
run(`
$('layout').selectedIndex=0;preset()
for(let r=0;r<4;r++){
 A[7].r=r;mode(1)
 const points=triangles.slice(-shapes.filter(s=>s.device>=7).reduce((n,s)=>n+(s.axis<0?6:60),0))
 const rack=points.slice(0,shapes.filter(s=>s.device===7).reduce((n,s)=>n+(s.axis<0?6:60),0)).flatMap(t=>t[0])
 const expected=bounds(A[7])
 for(const [axis,min,len] of [[0,expected[0],expected[2]],[1,0,66],[2,expected[1],expected[3]]]){
  const coord=rack.map(p=>p[axis])
  assert(Math.abs(Math.min(...coord)-min)<1e-6&&Math.abs(Math.max(...coord)-min-len)<1e-6)
 }
}
`)
run(`
let renders=0,released=0,allocated=0
class Mock{
 constructor(geometry,material,count){
  allocated++
  this.geometry=geometry;this.material=material;this.instanceMatrix={count}
  this.position=this.rotation=this.scale=this.target=this
  this.shadowMap={};this.shadow={camera:this,mapSize:this,dispose:()=>{}}
 }
 set(){return this} copy(){return this} add(){return this} sub(){return this}
 addScaledVector(){return this} rotateX(){} rotateZ(){} updateMatrix(){} setMatrixAt(){}
 computeBoundingSphere(){} updateProjectionMatrix(){} remove(){} lookAt(){} setSize(){}
 fromEquirectangular(){return this} render(){renders++} dispose(){released++}
}
const mock=new Proxy({},{get:()=>Mock})
gpu=createView(mock,Mock,$('gl'));wallKey='';mode(1);assert(gpu&&renders)
const baseline=allocated
for(let i=0;i<5;i++)draw()
assert.equal(allocated,baseline)
switchRenderer();assert(basic&&triangles.length);switchRenderer();assert(!basic&&gpu)
mode(2);activate(1);assert(gpu);const before=released;fallback()
assert(!gpu&&released>before&&triangles.length>0)
`)
console.log('Profilwechsel, Migration, Geometrie, Canvas und WebGL-Adapter (Mock) OK')

run("assert($('startup').hidden);$('p1').onclick();assert(active===1&&$('p1').textContent==='Test');$('p0').onclick();assert(active===0&&$('p0').textContent==='Tobi');const saved=JSON.stringify(snapshot());assemble();assert(row()&&A[4].d===244);assert(A[3].off===JSON.parse(saved)[0][3].off);activate(1);activate(0);assert(row());assemble();assert(!row()&&A[4].d===84)")

const flat=require('fs').readFileSync('wohnung.html','utf8').split('<script>')[1].split('</script>')[0]
run(`
switchProfile(0);assert(validItems(items)&&items.length===31&&catalog.length===38)
assert(zones.every((z,i)=>items.some(a=>whichRoom(a)===i)))
assert(!map.innerHTML.includes('NaN'))
$('space').onclick();assert(triangles.length>200)
$('plan').onclick();focus(1);choose(9);assert(whichRoom(get())===1)
$('turn').onclick();assert(get().r===1)
$('move').onchange({target:{value:'4'}});assert(whichRoom(get())===4)
$('remove').onclick();assert(items[31].off)
$('removed').onclick({target:{closest:()=>({dataset:{restore:'31'}})}});assert(!get().off)
$('undo').onclick();assert(items[31].off)
switchProfile(1);assert(items.length===31);switchProfile(0);assert(items[31].off)
for(let k=0;k<catalog.length;k++)choose(k)
assert(validItems(items));assert(apartmentGraph(items,true).every(s=>[s.w,s.h,s.d,s.x,s.y,s.z,s.angle].every(Number.isFinite)))
console.log('Wohnung OK')
`,flat)
