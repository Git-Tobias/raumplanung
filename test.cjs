const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0]
const db=new Map(),noop=()=>{}
function run(test,preview=false,program=src){
const els={},ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:g=>{if(preview)fs.writeFileSync('check.rgba',g.data)}},{get:(o,k)=>o[k]||noop})
for(const m of html.matchAll(/\bid=(?:"([^"]+)"|([a-zA-Z0-9]+))/g)){
 const id=m[1]||m[2]
 els[id]={style:{setProperty:noop},children:[],dataset:{},addEventListener:noop,selectedIndex:0,clientWidth:preview?650:375,clientHeight:preview?650:310,getContext:()=>ctx,setAttribute:noop,showModal:noop,select:noop,close:noop,value:id==='hour'?13:1}
}
els.pad.children=[...'wasd'].map(key=>({dataset:{key}}));els.presets.children=[{},{},{}]
const env={localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},window:{addEventListener:noop},requestAnimationFrame:noop,document:{querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>({}),getElementById:k=>{assert(els[k],k);return els[k]}},location:{href:'https://example.test/',hash:''},assert,console,structuredClone,TextEncoder,TextDecoder,Response,Blob,CompressionStream,DecompressionStream,atob,btoa,alert:console.log,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop}
return vm.runInNewContext(program+';\n'+test,env)
}
async function test(){
run(`
for(const [i,[name,color,l,w]] of courtSports.entries()){
 const marks=courtLines(i)
 assert(marks.length>=7)
 for(const m of marks)for(const [x,y] of m.points){
  assert(Math.abs(x)<=l/2+.16 && Math.abs(y)<=w/2+.16,m.name)
 }
 const [a,b]=marks.filter(m=>/^(Torlinie|Grundlinie)/.test(m.name))
 const [p,q]=courtMeasure(courtNearest([-30,2],a),courtNearest([30,-3],b),a,b)
 assert.equal(Math.hypot(p[0]-q[0],p[1]-q[1]),l)
}
const threePointArc=courtLines(1).find(m=>m.name.startsWith('Dreierbogen'))
assert(Math.abs(courtNearest([-12,0],threePointArc)[0]+5.675)<.001)
`)
const legacyIds=JSON.parse(fs.readFileSync('tests/catalog.json','utf8'))
run(`
const prior=${JSON.stringify(legacyIds)}
assert.deepEqual(models.slice(0,prior.length).map(m=>m.id),prior)
assert.equal(slots.size,models.length)
for(const [k,m] of models.entries()){
 assert.equal(slot(m.id),k)
 const item=makeItem(k,200,250)
 assert.equal(item.product,m.product)
 assert.equal(item.price,undefined)
 assert.equal(portable(item),m.spec[1]==='portable')
 if(m.top)assert(onTop(makeItem(setago,200,250),item))
}
assert.equal(new Set(additions.map(a=>a.id)).size,additions.length)
assert(suggestions.flat().every(k=>models[k]))
for(const [id,q] of Object.entries(shopQuotes)){
 const product=makeItem(slot(id),200,250)
 assert(product.product&&q.source&&q.eur>=0&&Number.isFinite(q.eur))
 assert.equal(purchasePrice(product),undefined)
 assert.equal(purchasePrice({...product,toBuy:true}),q.eur)
}
assert.equal(priceSummary(items).pending,0)
assert.equal(readEuro(' 1.234,56 '),1234.56)
assert.equal(readEuro('0.00'),0)
assert.equal(readEuro(''),undefined)
for(const text of ['-2','NaN','1.2.3','2,005','100000001','1e3'])assert(Number.isNaN(readEuro(text)))
for(const value of [1,'ja',null])assert(!validExtra({toBuy:value}))
const ownedSofa={...items[0],price:123},buySofa={...items[0],toBuy:true}
assert.equal(purchasePrice(ownedSofa),undefined)
assert.equal(purchasePrice(buySofa),1749)
assert.equal(purchasePrice({...buySofa,price:0}),0)
assert.deepEqual(priceSummary([ownedSofa,buySofa,{...buySofa,off:true},
 {...buySofa,price:0.1},{...buySofa,price:0.2},{...buySofa,gym:0}]),
 {owned:1,pending:4,missing:1,cents:174930})
const stable=state()
focus(0);selected=items.findIndex(o=>o.k===melva);refresh()
assert.equal($('objectTools').hidden,false)
assert.equal($('itemName').textContent,get().name)
assert(!$('copy').hidden)
$('deselect').onclick()
assert($('objectTools').hidden)
assert.equal(stable,state())
focus(gymZone);selected=items.indexOf(erg());refresh()
assert($('copy').hidden&&$('replace').hidden)
assert.equal(stable,state())
motionQuality(50);motionQuality(50);assert.equal(motionScale,1)
motionQuality(50);assert(motionScale<1)
`)
assert(!html.includes('/* THEME */'))
assert(!html.includes('id=add '))

assert.doesNotMatch(html,/structureFields|morePart|rotatePart|dropPart|Bauteil wählen/)
run(`
const browse=(u,b)=>free((u-leftEdge)/px,(b-topEdge)/px)
const patio=zones.findIndex(r=>r.outdoor)
assert(patio>=0)
assert.equal(zones.length,7)
assert.equal(area.toFixed(2),'76.74')
assert.equal(deckArea.toFixed(1),'43.4')
assert.equal(northDegrees(automaticNorth),83.8)
assert(orientationSvg().includes('1 m'))
mark=[[350,1010],[350+100*px,1010]]
assert(overlays().includes('ca. 100 cm'))
mark=[]
for(let b=513;b<=546;b++){
 assert(inside(503,b,walls)&&!browse(503,b),'lückenlose Wand am Flur')
 assert.equal(zoneAt(503,b),-1)
}
assert(browse(503,595),'großer Durchgang bleibt offen')
for(let b=815;b<=1030;b++)assert(browse(383,b),'Wohnzimmer bis Deck bei '+b)
assert(!browse(475,deckFront)&&!browse(475,deckFront+40))
assert.equal(zoneAt(477,deckFront+12),-1)
assert(!withinPlan([deckLeft-12,1120,48,54]))
assert(withinPlan([220,920,95,120]))
assert(!withinPlan([435,920,95,120]))
for(const high of [false,true]){
 const parts=building(high,0,high)
 const crossing=(u,v)=>parts.filter(s=>Math.abs(s.x-(u-leftEdge)/px/100)<s.w/2&&Math.abs(s.z-(v-topEdge)/px/100)<s.d/2)
 assert(crossing(503,531).some(s=>s.h>=(high?2.89:.43)))
 assert(crossing(380,920).some(s=>s.surface.mapKind==='oak'&&s.y<0))
 assert(!crossing(380,920).some(s=>s.y>H/100))
 assert(crossing(700,1320).some(s=>s.surface.mapKind==='gravel'))
 assert(parts.some(s=>s.axis===8))
}
const legacy=JSON.parse(state())
delete legacy.orientationVersion
legacy.items=legacy.items.filter(o=>!o.seed)
legacy.light=[0,12,2]
const revised=draft(legacy)
assert.equal(revised.light[0],automaticNorth)
assert.equal(revised.items.length,legacy.items.length+additions.length)
assert.equal(draft(revised).items.length,revised.items.length)
revised.light[0]=0
assert.equal(draft(revised).light[0],0,'explizite Wahl des Nordpfeils merken')
const rugs=revised.items.filter(o=>o.seed==='living-kibek-2127760017')
assert.equal(rugs.length,1)
const rug=rugs[0],coffee=revised.items.find(o=>o.k===homary)
const sofa=items[0]
assert.equal(sofa.seed,melvaId)
assert.equal(sofa.k,melva)
assert.equal(sofa.price,undefined)
assert(sofa.product.endsWith('sofa-melva-3-sitzer-156176.html'))
assert.deepEqual([sofa.w,sofa.d,sofa.h,sofa.r,sofa.z],[238,101,75,3,coffee.z])
assert(!sofa.off&&items.length===26&&items.every(a=>!a.off&&a.price===undefined))
assert(footprint(sofa)[0]>165&&whichRoom(sofa)===0)
const gap=(coffee.x-sofa.x)/px-(coffee.w+sofa.d)/2
assert(gap>38&&gap<40)
selected=0
assert.equal(warnings(),'')
selected=-1
// Build the historic slot layout explicitly for pre-inventory migration tests.
function oldInventory(){
 const q=JSON.parse(state())
 const deckExamples=oldDeck.map(({id,k,x,z,r})=>({...makeItem(k,x,z),r,seed:id,off:true}))
 q.items=[...furnished().map(a=>a.seed?a:{...a,off:true}),...q.items.slice(2),...deckExamples]
 return q
}
const preMelva=oldInventory()
preMelva.items[0]={...makeItem(0,197.5,324),r:3,w:333,d:78}
preMelva.items[1].off=false
const migrated=draft(preMelva)
assert.deepEqual(migrated.items[0],sofa)
assert(migrated.items[1].off&&!preMelva.items[1].off)
assert.equal(draft(migrated).items.filter(o=>o.k===melva).length,1)
migrated.items[0].off=true
assert(draft(migrated).items[0].off)
for(const i of [0,1]){
 const edited=JSON.parse(JSON.stringify(preMelva))
 edited.items[i].price=562
 const result=draft(edited)
 assert.equal(result.items[i].price,562)
 assert(result.items.find(o=>o.k===melva).off)
 assert(!result.items[0].off&&!result.items[1].off)
}
for(const axis of [11,12,13]){
 const {vertices,faces}=melvaMesh(axis,5)
 assert(vertices.every(p=>p.every(n=>Number.isFinite(n)&&Math.abs(n)<=.500001)))
 assert(faces.every(f=>f.length>=3&&f.every(i=>vertices[i])))
}
for(let r=0;r<4;r++){
 const sections=[]
 furniture(sections,{...sofa,r},0)
 const tops=[11,12,13].map(axis=>{
  const pieces=sections.filter(s=>s.axis===axis)
  assert.equal(pieces.length,2)
  assert(pieces.every(s=>s.surface.mapKind==='weave'&&s.surface.color===0xeee6d9))
  return Math.round(100*(pieces[0].y+pieces[0].h/2))
 })
 assert.deepEqual(tops,[45,75,58])
 const [x0,z0,b,d]=footprint({...sofa,r})
 for(const s of sections){
  const u=s.x*100*px+leftEdge,v=s.z*100*px+topEdge
  const dx=(r%2?s.d:s.w)*50*px,dz=(r%2?s.w:s.d)*50*px
  assert(u-dx>=x0-1e-6&&v-dz>=z0-1e-6&&u+dx<=x0+b+1e-6&&v+dz<=z0+d+1e-6)
 }
}
const stool=items.find(a=>a.k===melvaStool)
assert(stool.product.endsWith('DEQ23WES46090-203072')&&stool.color===sofa.color)
assert.equal(purchasePrice(stool),undefined)
assert.equal(purchasePrice({...stool,toBuy:true}),699)
assert.equal(whichRoom(stool),0)
assert.equal(supportHeight(stool,[rug]),1)
assert(!furnitureAreas({...coffee,trayOpen:true}).some(p=>overlap(footprint(stool),p)))
for(let r=0;r<4;r++){
 const parts=[]
 furniture(parts,{...stool,r},0)
 assert.equal(parts.filter(p=>p.axis===6).length,8)
 assert(parts[0].axis===11&&parts[0].surface.mapKind==='weave')
 assert(Math.abs(parts[0].y+parts[0].h/2-.45)<1e-6)
 assert(Math.abs(footprint({...stool,r})[2]-(r%2?72:116)*px)<1e-6)
}
const preStool=JSON.parse(state())
preStool.items=preStool.items.filter(o=>o.k!==melvaStool)
assert.deepEqual(draft(preStool).items,items)
preStool.items.push(makeItem(0,stool.x,stool.z))
assert(draft(preStool).items.find(o=>o.k===melvaStool).off)
const side=items.find(a=>a.seed===andeId)
assert.equal(side.k,ande)
assert.deepEqual([side.w,side.d,side.h,side.price],[40,40.8,57,undefined])
assert(side.product.endsWith('ande-side-table-frosty-blue')&&!side.off)
assert.equal(whichRoom(side),0)
selected=items.indexOf(side)
assert.equal(warnings(),'')
selected=-1
const preAnde=items.filter(a=>a.seed!==andeId)
const loaded=seedFurniture(preAnde.slice())
assert.deepEqual(loaded.at(-1),side)
loaded.at(-1).off=true
assert.equal(seedFurniture(loaded).filter(a=>a.k===ande&&!a.off).length,0)
assert(seedFurniture([...preAnde,makeItem(2,side.x,side.z)]).at(-1).off)
for(let r=0;r<4;r++){
 const parts=[],a={...side,r}
 furniture(parts,a,0)
 const [u,v,b,d]=footprint(a)
 for(const s of parts){
  const x=s.x*100*px+leftEdge,z=s.z*100*px+topEdge
  assert(x-s.w*50*px>=u-1e-6&&x+s.w*50*px<=u+b+1e-6)
  assert(z-s.d*50*px>=v-1e-6&&z+s.d*50*px<=v+d+1e-6)
 }
 const height=list=>Math.round(1000*Math.max(...list.map(s=>s.y+s.h/2)))
 assert.equal(height(parts),570)
 assert.equal(height(parts.filter(s=>s.w>.39)),550)
 assert(parts.some(s=>s.w===.025&&s.h>.55))
}
assert.equal(whichRoom(rug),0)
assert(isRug(rug)&&isRug(makeItem(32,0,0)))
assert.equal(rug.product,'https://www.kibek.de/p/2127760017/bodensee')
assert.equal(rug.price,undefined)
assert.deepEqual([rug.w,rug.d,rug.h,rug.x,rug.z],[200,250,1,coffee.x,coffee.z])
assert(covers([footprint(rug)],footprint(coffee)))
assert.equal(coffee.price,undefined)
assert(coffee.product.endsWith('natural-12774.html'))
assert.deepEqual([coffee.w,coffee.d,coffee.h],[60,60,40])
const beforeTable=oldInventory()
beforeTable.items[3]={...makeItem(3,309,335),w:116,d:67,r:1}
const upgraded=draft(beforeTable)
assert.equal(upgraded.items.length,beforeTable.items.length)
assert.equal(upgraded.items[3].seed,homaryId)
assert.equal(upgraded.items.filter(o=>o.k===homary).length,1)
const moved=JSON.parse(JSON.stringify(beforeTable))
moved.items.find(o=>o.k===bodensee).z+=18
assert.equal(draft(moved).items[3].z,353,'verschobener Teppich')
beforeTable.items[3].name='Eigener Tisch'
const custom=draft(beforeTable)
assert.equal(custom.items[3].name,'Eigener Tisch')
assert(!overlap(footprint(custom.items[3]),footprint(custom.items.find(o=>o.k===homary))))
upgraded.items[3].off=true
assert(draft(upgraded).items[3].off)
assert.equal(supportHeight(coffee,[rug]),1)
for(let r=0;r<4;r++)for(const trayOpen of [false,true]){
 const a={...coffee,r,trayOpen},areas=furnitureAreas(a)
 assert(areas.every(area=>covers([footprint(rug)],area)))
 const pieces=[]
 furniture(pieces,a,3,1)
 const rims=pieces.filter(p=>p.axis===9)
 assert.equal(rims.length,2)
 assert.equal(pieces.filter(p=>p.axis===0).length,3)
 assert(Math.abs(Math.max(...pieces.map(p=>p.y+((p.axis===0?p.w:p.h)/2)))-.41)<1e-8)
 assert.equal(pieces.filter(p=>Math.abs(p.y-p.h/2-.01)<1e-8&&p.axis===6).length,3)
 const [u,v,w,d]=areas.at(-1),lid=rims[1]
 assert(Math.abs((lid.x*100*px+leftEdge)-(u+w/2))<1e-7)
 assert(Math.abs((lid.z*100*px+topEdge)-(v+d/2))<1e-7)
}
for(let r=0;r<4;r++){
 const a={...rug,r},base=footprint(a),parts=[]
 assert(withinPlan(base)&&!placementBarriers.concat(doorAreas).some(b=>overlap(base,b)))
 furniture(parts,a,7)
 assert(parts.some(p=>p.surface.mapKind==='wool'&&Math.abs(p.y+p.h/2-.01)<1e-8))
 assert(symbol(a,7).includes('url(#woolLoop)'))
 assert.equal(base[2],(r%2?250:200)*px)
}
rug.off=true
assert(draft(revised).items.find(o=>o.seed===rug.seed).off,'entfernter Teppich bleibt entfernt')
assert(map.innerHTML.indexOf('data-i="'+items.findIndex(o=>o.k===bodensee)+'"')<map.innerHTML.indexOf('data-i="1"'))
const activeOutside=list=>list.filter(a=>!a.off&&a.gym===undefined&&whichRoom(a)!==gymZone)
assert.deepEqual(activeOutside(items).map(a=>a.k).sort(),[40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55])
assert.equal(items.filter(a=>a.gym!==undefined&&!a.off).length,10)
const baseline=standardPlan()
assert.deepEqual(baseline.items,items)
for(const entry of additions){
 const matches=baseline.items.filter(a=>a.seed===entry.id)
 assert.equal(matches.length,1,entry.id)
 const [a]=matches
 assert(!a.off&&a.k===entry.k,entry.id)
 assert(Math.hypot(a.x-entry.x,a.z-entry.z)<1e-6,entry.id)
}
assert(!items.some(a=>a.seed?.startsWith('deck-')))
assert.deepEqual(activeOutside(initialPlan(-1).items).map(a=>a.k).sort(),[40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55])
const kitchen=list=>list.filter(a=>a.seed?.startsWith('kitchen-'))
const units=kitchen(items)
assert.equal(units.length,6)
for(const unit of units){
 assert(!unit.off&&whichRoom(unit)===5&&withinPlan(footprint(unit)))
 assert(!placementBarriers.concat(doorAreas).some(r=>overlap(footprint(unit),r)))
 assert(!units.some(a=>a!==unit&&overlap(footprint(unit),footprint(a))))
 const parts=[]
 furniture(parts,unit,77)
 assert(parts.every(s=>s.y+s.h/2<=unit.h/100+1e-6&&s.y-s.h/2>=-1e-6))
 if(unit.k===48)assert(parts.filter(s=>s.tilt).length===16&&parts.some(s=>s.surface.mapKind==='frosted'))
 if(unit.k===46)assert(parts.filter(s=>s.axis===10).length>=8)
}
const previousKitchen=oldInventory()
previousKitchen.items=previousKitchen.items.filter(a=>!a.seed?.startsWith('kitchen-'))
assert.deepEqual(kitchen(draft(previousKitchen).items),units)
previousKitchen.items[26].off=false
previousKitchen.items[26].name='Eigener Kühlschrank'
const retained=draft(previousKitchen)
assert(!retained.items[26].off&&kitchen(retained.items)[0].off)
const removedKitchen=JSON.parse(state())
for(const o of kitchen(removedKitchen.items))o.off=true
assert(kitchen(draft(removedKitchen).items).every(a=>a.off))
const beforeFive=JSON.parse(state())
beforeFive.items=beforeFive.items.filter(a=>a.k<50)
const fresh=draft(beforeFive),again=draft(fresh)
assert.deepEqual(again,fresh)
assert.deepEqual(fresh.items,items)
const bench=items.find(a=>a.k===besta),art=items.find(a=>a.k===nineMoods)
assert.equal(bench.color,'#c5935e')
assert.equal(purchasePrice({...bench,toBuy:true}),185)
const oldBench={...bench,h:38,color:'#ded0ba',name:'IKEA BESTÅ · Selsviken Hochglanzweiß',product:'https://www.ikea.com/de/de/p/besta-tv-bank-mit-tueren-eicheneff-wlas-selsviken-hochglanz-weiss-s59330715/'}
assert.deepEqual(draft({...fresh,items:items.map(x=>x===bench?oldBench:x)}).items,items)
const customBank={...bench,color:'#123456',name:'TV',product:'privat',price:99}
assert.deepEqual(updateBestaFinish(customBank),customBank)
for(const r of [0,1,2,3]){
 const parts=[]
 furniture(parts,{...bench,r},0)
 const oak=parts.filter(p=>p.surface.mapKind==='oak')
 assert.equal(oak.length,3)
 assert(oak.every(p=>p.y>.38&&Math.abs(p.h-.022)<1e-8&&p.surface.color===0xc5935e))
 assert.equal(parts.filter(p=>p.surface.color===0xf9f9f6&&p.surface.mapKind==='enamel').length,6)
}
assert.equal(bench.z,items[0].z)
assert.equal(art.mount,112)
assert(art.product.endsWith('simple=DEQ24MAD48206-210308'))
assert.deepEqual(items.filter(a=>a.k>=50).map(a=>[a.w,a.d,a.h]),[[180,42,40.2],[18,18,22],[50,2,70],[30,30,11],[24,24,27],[116,72,45]])
const lights=items.filter(portable)
assert.deepEqual(lights.map(l=>lightHeight(l,items,[rug])),[55,40.2,40.2])
assert(lights.every(l=>l.lit&&!l.off))
const added=items.filter(a=>a.k>=50)
assert(added.every(a=>a.price===undefined))
for(const lamp of lights){
 const shapes=[]
 furniture(shapes,lamp,3,38)
 assert(Math.abs(Math.max(...shapes.map(o=>o.y+o.h/2))-(38+lamp.h)/100)<1e-6)
}
const move={...bench},litCopy=lights.map(a=>({...a}))
move.r=2;move.x-=90
carryLamps(bench,move,litCopy)
assert(litCopy.slice(1).every(o=>onTop(o,move)))
assert.deepEqual(litCopy[0],lights[0])
const oldAnde=beforeFive.items.find(o=>o.k===ande)
oldAnde.z+=6
assert.equal(draft(beforeFive).items.find(o=>o.k===setago).z,oldAnde.z)
oldAnde.off=true
const fallback=draft(beforeFive).items
assert(onTop(fallback.find(a=>a.k===setago),fallback.find(a=>a.k===besta)))
const cleanCopy=JSON.parse(state())
cleanCopy.items.find(o=>o.k===stoneware).off=true
assert(draft(cleanCopy).items.find(o=>o.k===stoneware).off)
const beforeLights=state()
selected=items.findIndex(o=>o.k===setago)
$('lightToggle').onclick()
assert(!get().lit)
$('undo').onclick()
assert.equal(state(),beforeLights)
assert($('bin').hidden&&$('cost').hidden)
const older=oldInventory()
delete older.inventoryVersion
for(const o of older.items)if(oldPrices[o.k])o.price=oldPrices[o.k]
assert.deepEqual(draft(older).items,items)
const historical=JSON.stringify(older)
older.items[20].off=false // deliberately restored
older.items[4].color='#223344'
older.items[5].x+=5
older.items[6].price=25
older.items.find(a=>a.seed==='deck-table').name='Mein Tisch'
older.items.push({...older.items[2]})
older.items[0].price=562
const copied=JSON.stringify(older),clean=draft(older)
assert.equal(JSON.stringify(older),copied)
assert.deepEqual(draft(clean),clean)
assert.equal(clean.items.length,items.length+6)
assert.equal(clean.items[0].price,562)
assert(clean.items.some(a=>a.k===20&&!a.off))
assert.equal(clean.items.filter(a=>a.off).length,5)
assert.equal(clean.items.at(-1).name,'Sessel')
assert.deepEqual(clean.items.filter(a=>a.gym!==undefined),older.items.filter(a=>a.gym!==undefined))
const early=JSON.parse(historical)
delete early.examplesArchived
for(const a of early.items)if(a.gym===undefined&&!gymFocus(whichRoom(a)))a.off=false
assert.deepEqual(draft(early).items,items)
storeLocal('library7.'+profile,[older.items[3]])
assert(!favoritesList('').includes('€'))
selected=0
$('buyItem').onchange({target:{checked:true}})
assert(!$('cost').hidden&&purchasePrice(get())===1749)
$('editPrice').onclick()
$('price').value='123,45'
$('amountForm').onsubmit({preventDefault(){}})
assert.equal(draft(JSON.parse(state())).items[0].price,123.45)
setPurchase(0,false)
assert($('cost').hidden&&$('editPrice').hidden&&get().price===123.45)
setPurchase(0,true)
assert.equal(purchasePrice(get()),123.45)
$('editPrice').onclick()
$('price').value=''
$('amountForm').onsubmit({preventDefault(){}})
assert.equal(purchasePrice(get()),1749)
$('undo').onclick()
selected=0
$('copy').onclick()
assert(!get().toBuy&&get().price===123.45)
assert.equal(priceSummary(items).cents,12345)
$('undo').onclick()
selected=0
$('remove').onclick()
assert.equal(priceSummary(items).pending,0)
restore(0)
assert.equal(priceSummary(items).cents,12345)
for(let step=0;step<6;step++)$('undo').onclick()
assert.deepEqual(draft(JSON.parse(historical)).items,items)
focus(-1)
assert(map.innerHTML.includes('stoneBed'))
// Exercise the room controls with a populated test fixture in every room.
items=JSON.parse(historical).items.map(withoutShopPrice)
for(const a of items)if(!gymFocus(whichRoom(a))&&whichRoom(a)!==5&&whichRoom(a)!==0&&a.k!==1)a.off=false
refresh()
const original=state()
globalThis.confirm=()=>false
$('reset').onclick()
assert.equal(state(),original)
globalThis.confirm=()=>true
$('reset').onclick()
assert.deepEqual(JSON.parse(state()),baseline)
assert.equal(undo.length,1)
$('undo').onclick()
assert.equal(state(),original)
assert($('clearRoom').hidden&&$('panel').hidden&&$('erg').hidden)
assert(!$('rooms').hidden&&!$('reset').hidden)
assert.equal(($('rooms').innerHTML.match(/data-room=/g)||[]).length,zones.length)
$('clearRoom').onclick();$('erg').onclick();$('presets').children[2].onclick()
assert.equal(state(),original)
for(const [i,a] of items.entries())if(!a.off){
 selected=i
 assert.equal(warnings(),'',a.name+' im Grundentwurf')
}
for(const [i,r] of zones.entries()){
 focus(i)
 assert.equal($('panel').hidden,!gymFocus(i))
 assert.equal($('erg').hidden,!gymFocus(i))
 assert(!$('clearRoom').hidden&&!$('clearRoom').disabled&&$('reset').hidden)
 $('reset').onclick()
 assert.equal(state(),original)
 assert(!map.innerHTML.includes('NaN'))
 if(!gymFocus(i)){
  $('erg').onclick();$('presets').children[1].onclick()
  assert.equal(state(),original)
 }
 const active=roomItems(),other=()=>JSON.stringify(items.filter(o=>!belongsHere(o)))
 const unchanged=other()
 assert(active.length>0)
 if(i===patio){
  assert.equal(active.length,7)
  const table=active.find(o=>o.k===38),shapes=[]
  furniture(shapes,table,0)
  assert(Math.abs(footprint(table)[3]/px-180)<1e-6)
  assert(shapes.some(s=>s.w===1.8&&Math.abs(s.angle+Math.PI/2)<1e-6))
 }
 globalThis.confirm=()=>false
 $('clearRoom').onclick()
 assert.equal(state(),original)
 globalThis.confirm=()=>true
 $('clearRoom').onclick()
 assert.equal(roomItems().length,0)
 assert.equal(unchanged,other())
 assert($('clearRoom').disabled&&$('erg').hidden&&!$('undo').disabled)
 assert.equal(equipmentList('').includes('data-device'),gymFocus(i))
 assert.equal(undo.length,1)
 if(i===patio){
  assert(map.innerHTML.includes('stoneBed'))
  const saved=draft(JSON.parse(state()))
  assert.equal(saved.items.filter(a=>a.seed&&!a.off&&whichRoom(a)===patio).length,0)
 }
 $('undo').onclick()
 assert.equal(state(),original)
}
focus(gymZone)
for(const i of [0,1]){
 $('presets').children[i].onclick()
 assert(gymIssues().endsWith('Geräteflächen frei'),gymIssues())
 $('undo').onclick()
}
$('clearRoom').onclick()
focus(0);assert(!canRestore(erg()))
focus(-1);assert(!canRestore(erg()))
focus(gymZone);restore(items.indexOf(erg()));assert(rowerHere())
$('undo').onclick();$('undo').onclick()
assert.equal(state(),original)
focus(patio);choose(39)
assert.equal(whichRoom(get()),patio)
assert(withinPlan(footprint(get())))
$('undo').onclick();assert.equal(state(),original)
for(const i of [-1,patio,gymZone]){
 focus(i);overview()
 for(const aspect of [360/740,390/844,1,16/9]){
  const radius=orbitDistance(aspect)
  let extent=0
  for(const [near,width,height] of frameCorners){
   assert(radius>near)
   extent=Math.max(extent,2*orbitFocal*Math.max(width/aspect,height)/(radius-near))
  }
  assert(extent>.9&&extent<.95,'Startzoom bei '+aspect)
 }
}
`)
db.clear()
run(`
const original=state()
assert.deepEqual(planFrame(),areaBox())
$('zoomIn').onclick();assert.equal(planCamera.scale,1.25)
$('zoomOut').onclick();assert.equal(planCamera,null)
const anchor={x:850,y:740}
movePlan(4,anchor)
const [l,t,w,h]=areaBox(),frame=planFrame()
assert.equal((anchor.x-l)/w,(anchor.x-frame[0])/frame[2])
assert.equal((anchor.y-t)/h,(anchor.y-frame[1])/frame[3])
const center={x:planCamera.x,y:planCamera.z}
movePlan(1,anchor,{x:anchor.x-16,y:anchor.y+5})
assert.equal(planCamera.x,center.x+16)
assert.equal(planCamera.z,center.y-5)
movePlan(20)
assert.equal(planCamera.scale,16)
assert.equal(state(),original)
const detail=planFrame()
$('walk').onclick()
assert.equal(zone,4)
assert(Math.abs(x*px+leftEdge-planCamera.x)<1e-6&&Math.abs(z*px+topEdge-planCamera.z)<1e-6)
$('plan').onclick()
assert.equal(zone,-1)
assert.deepEqual(planFrame(),detail)
$('recenter').onclick()
assert.deepEqual(planFrame(),areaBox())
for(const [u,b,n] of [[222,213,0],[479,335,0],[844,1410,6],[754,550,2],[637,736,5],[923,265,1],[930,521,3]]){
 const spot=walkFromPlan(u,b,-1,items),[a,c,heading]=spot.start
 assert.equal(spot.room,n)
 assert(Number.isFinite(heading)&&free((a-leftEdge)/px,(c-topEdge)/px))
 assert(inside(a,c,zones[n].parts)&&!items.some(o=>!o.off&&!isRug(o)&&inside(a,c,furnitureAreas(o))))
}
focus(0)
const lamp=items.findIndex(o=>o.k===setago)
map.setPointerCapture=()=>{}
map.querySelector=()=>null
map.getScreenCTM=()=>({inverse:()=>null})
globalThis.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
const touch=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,pointerType:'touch',
 target:{closest:q=>q==='[data-i]'?{dataset:{i:lamp}}:null},type:'pointerup'})
const first=touch(1,222,213),second=touch(2,260,213)
map.onpointerdown(first)
map.onpointermove(touch(1,235,213))
assert.notEqual(state(),original)
map.onpointerdown(second)
map.onpointermove(touch(2,290,213))
map.onpointerup(second);map.onpointerup(first)
assert(planCamera.scale>2)
assert.equal(state(),original)
assert.equal(selected,-1);assert.equal(undo.length,0)
map.onpointerdown(first);map.onpointerup(first)
assert.equal(selected,lamp)
$('ruler').onclick()
map.onpointerdown(first);map.onpointerdown(second)
map.onpointerup(first);map.onpointerup(second)
assert.equal(mark.length,0)
map.onpointerdown(first);map.onpointerup(first)
assert.deepEqual(mark,[[222,213]])
focus(5)
assert.equal(planCamera,null)
$('walk').onclick()
assert.equal(x,(zones[5].start[0]-leftEdge)/px)
`)
db.clear()
run(`
const bath=zones.findIndex(r=>r.shower)
assert(bath>=0)
const s=showers[0], browse=(u,v)=>free((u-leftEdge)/px,(v-topEdge)/px)
assert.equal(showers.length,1)
assert.equal(windows2.length,8)
assert(inside(1024,510,windows2),'Außenfenster am Duschplatz')
for(let u=818;u<=1015;u++){
 assert(!inside(u,580,windows2)&&inside(u,580,walls),'durchgehende Trennwand')
 assert(!browse(u,580))
}
assert.equal(s.x+s.depth*px,1016)
assert.equal(s.z+s.width*px,575)
assert.equal(Math.round(s.width),139)
assert.equal(s.depth,90)
assert(s.split>0&&s.hinge>s.width/2&&s.door+s.front<s.depth)
assert(!browse(s.x+s.front*px,s.z+s.split*px/2),'links festes Glas')
const entry=s.z+(s.split+s.door/2)*px
for(let u=830;u<1006;u++)assert(browse(u,entry),'rechter Einstieg frei bei '+u)
assert(!browse(s.x+20,s.z+s.hinge*px),'geöffnete Tür entlang der rechten Wand')
assert(browse(965,490),'Duschfläche begehbar')
for(const [high,walk] of [[false,false],[true,false],[true,true]]){
 const parts=building(high,0,walk)
 const screens=parts.filter(p=>p.surface.mapKind==='clearGlass')
 assert.equal(screens.length,2)
 const [panel,leaf]=screens
 assert(panel.z<leaf.z&&panel.d>panel.w)
 assert.equal(leaf.w>leaf.d,walk||!high)
 assert(parts.some(p=>p.h>=(high?2.89:.43)&&Math.abs(p.x-(850-leftEdge)/px/100)<p.w/2&&Math.abs(p.z-(580-topEdge)/px/100)<p.d/2))
 assert(parts.some(p=>Math.abs(p.x-(1017-leftEdge)/px/100)<p.w/2&&Math.abs(p.z-(510-topEdge)/px/100)<p.d/2&&p.y-p.h/2<.001&&p.h>=.2),'Wand unter dem Fenster')
 const fittings=[]
 builtInShower(fittings,s,high,walk)
 assert(!fittings.some(p=>p.y<.03&&p.w>.4&&p.d>.4),'kein erhöhtes Duschbecken')
}
walk(bath)
assert.equal(yaw,-Math.PI/2)
assert(walkScale(.46)<walkScale(1.4))
assert(solids.at(-1).glass&&solids.at(-2).glass)
focus(bath)
assert($('roomInfo').textContent.includes('geschätzt'))
assert(map.innerHTML.includes('data-fixture="shower"'))
assert(!roomItems().length&&$('clearRoom').disabled)
choose(20)
const before=state()
globalThis.confirm=()=>true
$('clearRoom').onclick()
assert(!roomItems().length&&map.innerHTML.includes('data-fixture="shower"'))
$('undo').onclick()
assert.equal(state(),before)
choose(21)
assert(!overlap(footprint(get()),s.area))
get().x=s.x+30;get().z=s.z+37
assert(warnings().includes('Bodengleiche Dusche'))
$('undo').onclick()
assert.equal(state(),before)
mark=[[s.x,s.z+45],[s.x+s.depth*px,s.z+45]]
assert(overlays().includes('ca. 90 cm'))
`)
db.clear()
run(`
assert.equal(doors.length,5)
assert.equal(doorAreas.length,5)
assert.equal(heating.length,2)
assert(heating.every(r=>walkBarriers.includes(r)&&placementBarriers.includes(r)))
assert(interior.glazing[3].fixed)
assert.equal(interior.glazing[2].head,interior.glazing[3].head)
assert.equal(interior.glazing[6],undefined,'Sportzimmerfenster unverändert')
const photoPlan=structureSvg(0)
assert(photoPlan.includes('url(#boards)')&&photoPlan.includes('url(#slate)'))
assert.equal((photoPlan.match(/data-fixture="radiator"/g)||[]).length,2)
assert(!structureSvg(1).includes('url(#boards)'))
const sample=surfaceField('boards')
assert.equal(sample,surfaceField('boards'))
assert(sample.width===boardWidth*boardStarts.length&&sample.length===boardLength*2)
assert(Math.max(...surfaceField('slate').rgba.slice(0,3))<80)
for(const [high,walking] of [[false,false],[true,false],[true,true]]){
 const surfaces=building(high,0,walking)
 assert(surfaces.every(o=>o.w>0&&o.h>0&&o.d>0&&[o.x,o.y,o.z].every(Number.isFinite)))
 const fixed=k=>surfaces.filter(o=>o.surface.mapKind===k)
 assert(fixed('steel').some(o=>o.w>3.5)===high)
 assert.equal(fixed('splash').length,high?1:0)
 assert(fixed('enamel').length>80)
 assert.equal(fixed('slate').length,zones[5].parts.length)
 assert.equal(fixed('boards').length,zones.filter(o=>o.finish==='living').flatMap(o=>o.parts).filter(p=>!sharedGymSill(p)).length)
 assert(fixed('slate').concat(fixed('boards')).every(o=>o.y+o.h/2===0))
 assert(fixed('rubber').length>=2)
 assert(fixed('glass').some(o=>o.z<(gymZ-topEdge)/px/100&&o.x>(gymX-leftEdge)/px/100))
 assert(!fixed('boards').concat(fixed('slate'),fixed('steel'),fixed('sash'),fixed('paint')).some(o=>
  sharedGymSill([leftEdge+(o.x-o.w/2)*100*px,topEdge+(o.z-o.d/2)*100*px,o.w*100*px,o.d*100*px])))
 for(const other of [1,2,3]){
  const compare=building(high,other,walking).filter(o=>['slate','rubber','tile','splash','steel','enamel'].includes(o.surface.mapKind))
  assert.deepEqual(compare,surfaces.filter(o=>['slate','rubber','tile','splash','steel','enamel'].includes(o.surface.mapKind)))
 }
}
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
// The zoomed view never changes the physical 1 m scale or printed bounds.
focus(4)
movePlan(4,{x:840,y:760})
const viewBeforePrint=planFrame()
const print={}
window.print=()=>{}
$('paper').value=75
map.style.setProperty=(key,val)=>print[key]=parseFloat(val)
$('print').onclick()
assert.deepEqual(planFrame(),areaBox())
assert(Math.abs(print['--paperWidth']-(viewRight-viewLeft+40)*10/px/75)<1e-6)
assert(print['--paperWidth']<194&&print['--paperHeight']<240)
window.onafterprint()
assert.deepEqual(planFrame(),viewBeforePrint)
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
assert.equal(showers.length,0);assert.equal(items.length,1);assert.equal(gymZone,-1)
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
$('plan').onclick();$('ruler').onclick();mark=[[0,0],[100*px,0]];assert(overlays().includes('100,0 cm'))
$('plan').onclick();focus(4);choose(9);assert.equal(whichRoom(get()),4)
$('turn').onclick();assert.equal(get().r,1)
$('move').onchange({target:{value:'0'}});assert.equal(whichRoom(get()),0)
$('remove').onclick();assert(items.at(-1).off)
$('removed').onclick({target:{closest:()=>({dataset:{restore:String(items.length-1)}})}});assert(!get().off)
$('undo').onclick();assert(items.at(-1).off)
duplicate('Test',JSON.parse(state()));$('erg').onclick();assert(erg().assembled);focus(gymZone);$('erg').onclick();assert(!erg().assembled)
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
 setIndex(){} toNonIndexed(){this.attributes={position:{count:0}};return this}
 setAttribute(){} computeVertexNormals(){} setColorAt(){} setHex(){return this} setRGB(){} set(){return this} copy(){return this} add(){return this} sub(){return this}
 addScaledVector(){return this} rotateX(){} rotateZ(){} updateMatrix(){} setMatrixAt(){}
 computeBoundingSphere(){} updateProjectionMatrix(){} remove(){} lookAt(){} setSize(){}
 fromEquirectangular(){return this} render(){renders++} dispose(){released++}
}
const mock=new Proxy({},{get:()=>Mock})

gpu=createView(mock,Mock,$('gl'));overview();assert(gpu&&renders)
const allocatedBefore=allocated;drawFlat();assert.equal(allocatedBefore,allocated);overview();assert.equal(allocatedBefore,allocated)
walk(1);assert(gpu);gpu.dispose();assert(released>5)
`)
console.log('OK · Planzoom, Touch, Rundgang ab Ausschnitt, BESTÅ, SETAGO, MADO, VARMBLIXT, Steingut, Fotoküche, Beispielmöbel bereinigen, Kaufstatus und Preise, Ande Frosty Blue, Westwing Melva, Homary 12774, Kibek Bodensee, Fotovorlage, Dielenverlauf, Stahlträger, Heizkörper, Küchenbelag, Sportzimmer, Badwand, Duschzugang, Glas, Maßstab, Flurwand, Dachterrasse, 7 Räume, Leerräumen und Rückgängig, Türkorrektur, Planwechsel, 56 Möbel inkl. Melva XL-Hocker, Geräte, Druck, 3D, Rundgang, Varianten, Migration, Links, Konflikte')
}
test().catch(e=>{console.error(e);process.exitCode=1})
