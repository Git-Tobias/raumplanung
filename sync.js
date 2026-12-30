// URL fragments are read by this client. No network request is made for a copy.
const baseURL=location.href.split('#')[0],endpoint='https://jsonblob.com/api/jsonBlob'
const blobID=/^[a-zA-Z0-9-]{10,80}$/
let cloud=null,applying=false
function note(msg){$('connection').textContent=msg;$('live').textContent=msg}
async function encodePlan(raw){
 const bytes=new TextEncoder().encode(raw)
 const zipped=typeof CompressionStream!=='undefined'
 const arr=zipped?new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()):bytes
 let bin=''
 for(let i=0;i<arr.length;i+=8192)bin+=String.fromCharCode(...arr.slice(i,i+8192))
 return (zipped?'z':'p')+btoa(bin).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
async function decodePlan(payload){
 if(payload.length>650000)throw Error()
 const arr=Uint8Array.from(atob(payload.slice(1).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 if(payload[0]==='p')return JSON.parse(new TextDecoder().decode(arr))
 const reader=new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 let total=0,chunks=[]
 while(true){const {done,value}=await reader.read();if(done)break
  total+=value.length;if(total>600000){await reader.cancel();throw Error()}chunks.push(value)}
 return JSON.parse(await new Blob(chunks).text())
}
async function copyField(id){
 const input=$(id)
 try{await navigator.clipboard.writeText(input.value);$('connection').textContent='Link kopiert'}
 catch{input.select();$('connection').textContent='Link markieren und kopieren'}
}
$('snapshot').onclick=async()=>{
 try{
  $('copyUrl').value=baseURL+'#plan='+await encodePlan(state())
  $('shareCopy').hidden=false;$('sendSnapshot').hidden=!navigator.share
  $('connection').textContent='Diese Kopie enthält den aktuellen Stand. Falls der Messenger den Link kürzt, Plan als Datei exportieren.'
 }catch{$('connection').textContent='Kopierlink nicht verfügbar. Bitte Datei exportieren.'}
}
$('sendSnapshot').onclick=async()=>{try{await navigator.share({title:'Wohnung',url:$('copyUrl').value})}catch{}}
$('copySnapshot').onclick=()=>copyField('copyUrl')
$('copyLink').onclick=()=>copyField('url')
function setShare(){
 $('connected').hidden=!cloud;$('publish').hidden=!!cloud
 $('url').value=cloud?baseURL+'#live='+cloud.id:''
}
$('share').onclick=()=>{setShare();$('shareCopy').hidden=true;$('sharing').showModal()}
function stopConnection(){
 if(cloud){clearInterval(cloud.timer);clearTimeout(cloud.wait);cloud.request?.abort()}
 cloud=null;note('');setShare()
}
function cloudKey(){return 'online.'+slotKey()}
function rememberOnline(c){storeLocal(cloudKey(),{id:c.id,base:c.base,pending:c.pending})}
function attach(id,base,pending=false){
 stopConnection()
 const c=cloud={id,base,pending,busy:false}
 rememberOnline(c);setShare()
 c.timer=setInterval(()=>{if(!document.hidden)sync(c)},10000)
 note('Online · Abgleich alle 10 Sekunden')
 sync(c)
}
function resumeCloud(){
 const q=read(cloudKey(),null)
 if(q&&blobID.test(q.id)&&checkPlan(q.base))attach(q.id,draft(q.base),q.pending)
}
$('disconnect').onclick=()=>{
 storeLocal(cloudKey(),null);stopConnection();note('Verbindung getrennt. Der Online-Plan bleibt unter dem bisherigen Link verfügbar.')
}
function queueCloud(){
 if(!cloud||applying)return
 const c=cloud;c.pending=true;rememberOnline(c)
 clearTimeout(c.wait);c.wait=setTimeout(()=>sync(c),750)
 note('Lokal gespeichert · Online-Abgleich ausstehend')
}
async function send(id,method='GET',body,c){
 if(id&&!blobID.test(id))throw Error()
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),13000)
 if(c)c.request=ctl
 try{
  const r=await fetch(endpoint+(id?'/'+id:''),{method,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,
   headers:body?{'Content-Type':'application/json',Accept:'application/json'}:{Accept:'application/json'},body:body?JSON.stringify(body):undefined})
  if(!r.ok)throw Error()
  if(method==='POST'){
   const name=(r.headers.get('Location')||r.headers.get('X-jsonblob')||'').split('/').pop()
   if(!blobID.test(name))throw Error()
   return name
  }
  if(method==='GET'){
   const text=await r.text();if(text.length>600000)throw Error()
   const q=JSON.parse(text);if(!checkPlan(q))throw Error()
   return draft(q)
  }
 }finally{clearTimeout(timer)}
}
function equal(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function combine(old,local,remote){
 if(equal(old,local))return remote
 if(equal(old,remote)||equal(remote,local))return local
 const sameLight=equal(old.light,local.light)
 if(!sameLight&&!equal(old.light,remote.light)&&!equal(local.light,remote.light))return null
 const out={planId,orientationVersion:1,examplesArchived:true,items:[],light:sameLight?remote.light:local.light}
 if(local.items.length<old.items.length||remote.items.length<old.items.length)return null
 for(let i=0;i<old.items.length;i++){
  const a=old.items[i],b=local.items[i],d=remote.items[i]
  if(!equal(a,b)&&!equal(a,d)&&!equal(b,d))return null
  out.items.push(equal(a,b)?d:b)
 }
 out.items.push(...remote.items.slice(old.items.length),...local.items.slice(old.items.length))
 return checkPlan(out)?out:null
}
async function sync(c){
 if(c!==cloud||c.busy||grab||document.activeElement?.matches('input,textarea'))return
 c.busy=true
 try{
  const remote=await send(c.id,'GET',null,c)
  if(c!==cloud||grab)return
  const local=JSON.parse(state()),result=c.pending?combine(c.base,local,remote):remote
  if(!result){
   const keepKey=slotKey(Date.now())
   const id=Number(keepKey.split('.').pop())
   if(!storeLocal(keepKey,local)||!storeLocal(versionsKey(),[...versions(),{name:'Konflikt · lokale Kopie',id}]))throw Error()
   c.pending=false
  }
  const next=result||remote
  if(!equal(remote,next))await send(c.id,'PUT',next,c)
  if(c!==cloud)return
  c.base=next
  if(grab||!equal(local,JSON.parse(state()))){c.pending=true;rememberOnline(c);return}
  if(!equal(local,next)){
   remember();applyState(JSON.parse(JSON.stringify(next)));selected=-1;applying=true
   try{save();refresh()}finally{applying=false}
  }
  c.pending=false;rememberOnline(c)
  note(result?'Online · abgeglichen um '+new Date().toLocaleTimeString('de-DE'):'Gleichzeitige Änderung · lokale Kopie unter Entwürfe gesichert')
 }catch{if(c===cloud)note('Online-Abgleich fehlgeschlagen · lokaler Stand bleibt erhalten')}
 finally{c.busy=false}
}
$('publish').onclick=async()=>{
 const key=slotKey(),q=JSON.parse(state())
 $('publish').disabled=true;note('Online-Plan wird erstellt …')
 try{
  const id=await send('','POST',q)
  if(key===slotKey())attach(id,q,!equal(q,JSON.parse(state())))
 }catch{note('Online-Dienst nicht erreichbar oder Freigabe fehlgeschlagen. Link für eine Kopie verwenden.')}
 finally{$('publish').disabled=false}
}
async function openLink(){
 const hash=location.hash
 if(!/^#(plan|live)=/.test(hash))return
 const id=hash.slice(6),live=hash.startsWith('#live=')
 if(!confirm(live?'Gemeinsamen Plan von JSONBlob als neuen Entwurf öffnen? Änderungen an diesem Entwurf werden öffentlich synchronisiert.':'Geteilte Kopie als eigenen lokalen Entwurf öffnen?'))return
 try{
  if(live){
   const existing=versions().find(o=>read('online.'+slotKey(o.id),null)?.id===id)
   if(existing){switchProfile(0,existing.id);history.replaceState(null,'',baseURL);return}
  }
  const q=live?await send(id):await decodePlan(id)
  if(!checkPlan(q))throw Error()
  if(duplicate(live?'Gemeinsamer Plan':'Geteilte Kopie',q)){
   if(live)attach(id,q)
   history.replaceState(null,'',baseURL)
  }
 }catch{alert('Der Link ist ungültig, gekürzt oder aktuell nicht erreichbar. Deine Pläne bleiben erhalten.')}
}
migrate();switchProfile(0);openLink()
