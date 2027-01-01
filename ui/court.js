function initCourt(){
 const dialog=$('court'),map=$('ctMap'),active=new Set([0])
 let layers=false,snap=true,marks=[],picks=[],zoom=1,cx=0,cy=0,scale=1
 const fmt=d=>d.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' m'
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
 $('ctSports').innerHTML=courtSports.map(([name,color])=>
  `<button style="--sport:${color}">${name}</button>`).join('')
 const buttons=[...$('ctSports').children]
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(!layers)active.clear()
  if(active.has(i)&&active.size>1)active.delete(i)
  else active.add(i)
  draw()
 })
 $('ctLayers').onclick=()=>{
  layers=!layers
  while(!layers&&active.size>1)active.delete([...active][0])
  pressed($('ctLayers'),layers)
  draw()
 }
 $('ctMode').onclick=()=>{
  snap=!snap
  pressed($('ctMode'),snap)
  $('ctMode').textContent=snap?'Linienfang':'Freie Punkte'
  reset()
 }
 function fit(){
  cx=cy=0;zoom=1;view()
 }
 function view(){
  if(!dialog.open)return
  const w=map.clientWidth,h=map.clientHeight
  const span=i=>Math.max(...[...active].map(k=>courtSports[k][i]))
  scale=zoom*Math.min(w/(span(2)*1.12),h/(span(3)*1.22))
  cx=Math.min(20,Math.max(-20,cx));cy=Math.min(10,Math.max(-10,cy))
  map.setAttribute('viewBox',[cx-w/scale/2,cy-h/scale/2,w/scale,h/scale].join(' '))
  for(const path of $('ctLines').children)path.setAttribute('stroke-width',Math.max(.05,2/scale))
  readout()
 }
 function draw(){
  picks=[]
  const ids=[...active],i=ids.at(-1),[,,l,w]=courtSports[i]
  buttons.forEach((b,k)=>pressed(b,active.has(k)))
  $('ctSize').textContent=ids.length===1?(l+' × '+w+' m').replaceAll('.',','):ids.length+' Spielfelder'
  marks=ids.flatMap(courtLines)
  $('ctLines').innerHTML=marks.map(({sport,points,dash})=>{
   const ink=courtSports[sport][1]
   if(points.length===1)return `<circle cx="${points[0][0]}" cy="${points[0][1]}" r=".13" fill="${ink}"/>`
   return `<polyline stroke-linecap="${dash?"butt":"round"}" points="${points.join(' ')}" stroke="${ink}" stroke-dasharray="${dash||'none'}"/>`
  }).join('')
  const examples=[['Länge',[-l/2,0],[l/2,0]],['Breite',[0,-w/2],[0,w/2]]]
  const pair=(label,x)=>examples.push([label,[-x,0],[x,0]])
  if(i===0||i===6){pair('Torraumlinien',14);pair('7-m-Marken',13)}
  if(i===0)pair('Freiwurflinien',11)
  if(i===1){pair('Freiwurflinien',8.2);examples.push(['Dreierbogen',[12.425,0],[5.675,0]])}
  if(i===2){pair('Angriffslinien',3);examples.push(['Angriff bis Netz',[3,0],[0,0]])}
  if(i===3){pair('Aufschlaglinien',1.98);examples.push(['Einzel',[0,-2.59],[0,2.59]])}
  if(i===4)pair('10-m-Marken',10)
  if(i===5)pair('Schusskreise',11)
  $('ctExamples').innerHTML=examples.map(([label,a,b])=>`<button>${label} · ${fmt(dist(a,b))}</button>`).join('')
  ;[...$('ctExamples').children].forEach((el,k)=>el.onclick=()=>{
   const [label,a,b]=examples[k]
   picks=[{p:a,name:courtSports[i][0]},{p:b,name:label}]
   fit()
  })
  $('ctNote').textContent=[
   'Die 6- und 9-m-Linien verlaufen nur direkt vor dem Tor gerade. Der Abstand zum anderen Torraum ändert sich im Bogen.',
   'Der Dreierbogen hat 6,75 m Radius ab Korbmitte. Die geraden Abschnitte halten 90 cm Abstand zur Seitenlinie.',
   'Vom Netz bis zur Angriffslinie sind es 3 m, von dort bis zur Grundlinie weitere 6 m.',
   'Die inneren Seitenlinien gelten im Einzel. Die hintere Aufschlaglinie im Doppel liegt 76 cm vor der Grundlinie.',
   'Beispiel mit 40 × 20 m. Die Strafstoßmarken liegen 6 und 10 m vor dem Tor.',
   'Beispiel mit 40 × 20 m. Der Schusskreis hat 9 m Radius. Die Seitenlinien stehen für die Banden.',
   'Beispiel für Hallenfußball auf Handballlinien mit 6-m-Torraum und 7-m-Marke. Lokale Regeln können abweichen.'
  ][i]
  fit()
 }
 function reset(){picks=[];readout()}
 function readout(){
  const [a,b]=picks
  const points=b?courtMeasure(a.p,b.p,a.mark,b.mark):picks.map(q=>q.p)
  const length=b?dist(...points):0
  $('ctDistance').textContent=b?fmt(length):a?'A → B':'A'
  $('ctInfo').textContent=!a?(snap?'Tippe die erste Linie an.':'Tippe den Startpunkt an.'):
   a.name+(b?' → '+b.name:' · Wähle das Ziel.')
  const r=1/scale
  let svg=''
  for(const [k,path] of [...$('ctLines').children].entries()){
   const selected=picks.some(q=>q.mark===marks[k])
   path.style.opacity=a&&!selected&&a.mark?'.54':'1'
   path.style.strokeWidth=selected?Math.max(.08,4*r):''
  }
  if(b){
   const [[x,y],[X,Y]]=points
   for(const [stroke,width] of [['white',6],['#103c38',3]])
    svg+=`<path d="M${x} ${y}L${X} ${Y}" stroke="${stroke}" stroke-width="${width*r}"/>`
   const mx=(x+X)/2,my=(y+Y)/2-23*r
   svg+=`<g transform="translate(${mx} ${my}) scale(${r})"><rect x="-40" y="-13" width="80" height="26" rx="8" fill="#103c38"/><text fill="white" text-anchor="middle" y="5" font-size="14" font-weight="700">${fmt(length)}</text></g>`
  }
  points.forEach(([x,y])=>{
   svg+=`<circle cx="${x}" cy="${y}" r="${6*r}" fill="#103c38" stroke="white" stroke-width="${2*r}"/>`
  })
  $('ctMeasure').innerHTML=svg
 }
 function choose(p){
  let mark,best=Infinity,point=p
  if(snap){
   for(const m of marks){
    const q=courtNearest(p,m),d=dist(q,p)
    if(d<=best){mark=m;best=d;point=q}
   }
   if(best*scale>18){$('ctInfo').textContent='Näher an die Linie tippen oder Linienfang ausschalten.';return}
  }
  if(picks.length===2)picks=[]
  const name=mark?(active.size>1?courtSports[mark.sport][0]+' · ':'')+mark.name:'Punkt '+(picks.length?'B':'A')
  picks.push({p:point,mark,name})
  readout()
 }
 const fingers=new Map()
 let moved=false,start
 function local(e){
  const box=map.getBoundingClientRect()
  return [e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2]
 }
 function world([x,y]){return [cx+x/scale,cy+y/scale]}
 function gesture(){
  const [a,b]=fingers.values()
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,dist(a,b)]:[...a,0]
 }
 function changeView(factor,from=[0,0],to=from){
  const [x,y]=world(from),next=Math.max(1,Math.min(16,zoom*factor))
  const s=scale*next/zoom
  zoom=next;cx=x-to[0]/s;cy=y-to[1]/s
  view()
 }
 map.onpointerdown=e=>{
  if(e.button!==0)return
  map.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,local(e))
  moved=fingers.size>1;start=local(e)
 }
 map.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  const p=local(e)
  if(!moved&&dist(p,start)<5)return
  moved=true
  const before=gesture()
  fingers.set(e.pointerId,p)
  const after=gesture()
  changeView(before[2]?after[2]/before[2]:1,before,after)
 }
 map.onpointerup=e=>{
  if(fingers.delete(e.pointerId)&&!moved)choose(world(local(e)))
 }
 map.onpointercancel=map.onlostpointercapture=e=>fingers.delete(e.pointerId)
 map.onwheel=e=>{e.preventDefault();changeView(Math.exp(-e.deltaY*.002),local(e))}
 $('ctPlus').onclick=()=>changeView(1.5)
 $('ctMinus').onclick=()=>changeView(1/1.5)
 $('ctFit').onclick=fit
 $('ctReset').onclick=reset
 $('ctClose').onclick=()=>dialog.close()
 new ResizeObserver(view).observe(map)
 draw()
}
function showCourt(){
 if($('court').open)return
 $('court').showModal()
 if(!$('ctSports').children.length)initCourt()
}
$('openCourt').onclick=showCourt
$('court').onclose=()=>{
 if(location.hash==='#sporthalle')history.replaceState(null,'',baseURL)
}
window.addEventListener('hashchange',()=>{if(location.hash==='#sporthalle')showCourt()})
if(location.hash==='#sporthalle')showCourt()
