// One set of actions serves the dock, keyboard and context menu.
const compact=window.matchMedia?.('(max-width:980px)')
let sideOpen=!compact?.matches
const paths={
 undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
 ruler:'M3 15 15 3l6 6L9 21zM7 11l3 3m1-7 2 2m2 0 2 2',
 turn:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
 copy:'M9 9h11v12H9zM5 16H3V3h11v2',
 remove:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
 deselect:'M6 6l12 12M6 18 18 6',
 inspector:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9M9 4v4m5 2v4m-7 2v4'
}
paths.collapse=paths.deselect
for(const [id,d] of Object.entries(paths)){
 $(id).insertAdjacentHTML?.('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>')
}
// Move existing buttons rather than maintaining duplicate event paths.
function contextualActions(){
 const quick=$('quick')
 if(!quick.append)return
 const compactPlan=compact.matches&&!sideOpen&&!three&&!measuring
 const candidates=[['erg','panel',!get()||get()===erg()],['lightToggle','functions',true],['tray','functions',true]]
 for(const [id,home,allowed] of candidates){
  const button=$(id),parent=compactPlan&&allowed&&!button.hidden?quick:$(home)
  if(parent!==button.parentNode)parent.prepend(button)
 }
 quick.hidden=!quick.children.length
}
function panelState(open,focusPanel=false){
 sideOpen=open
 contextualActions()
 const modal=open&&!!compact?.matches
 $('workspace').dataset.open=open?'yes':'no'
 $('shade').hidden=!modal
 $('inspector').setAttribute('aria-expanded',String(open))
 $('inspector').hidden=open&&!modal
 document.querySelectorAll('header,article').forEach(el=>el.inert=modal)
 if(focusPanel){
  $('sidebar').scrollTop=0
  $(open?'collapse':'inspector').focus?.({preventScroll:true})
 }
}
function closeContext(){
 $('objectTools').dataset.context='no'
 $('objectTools').style.left=$('objectTools').style.top=''
}
function updateWorkspace(){
 closeContext()
 const a=get()
 $('dock').dataset.selected=a?'yes':'no'
 $('selection').hidden=$('objectTools').hidden=!a
 $('tip').hidden=!!a&&!measuring
 if(a){
  $('itemName').textContent=a.name
  $('itemSize').textContent=[a.w,a.d,a.h].join(' × ').replaceAll('.',',')+' cm'
 }
 $('mobileStatus').textContent=$('saved').textContent
 panelState(three&&full&&compact?.matches?false:sideOpen)
}
$('inspector').onclick=()=>panelState(!sideOpen,true)
$('collapse').onclick=$('shade').onclick=()=>panelState(false,true)
$('deselect').onclick=()=>{selected=-1;refresh()}
compact?.addEventListener('change',()=>panelState(!compact.matches))
map.oncontextmenu=e=>{
 if(three||measuring)return
 const node=e.target.closest('[data-i]')
 if(!node)return
 e.preventDefault()
 selected=Number(node.dataset.i)
 refresh()
 const tools=$('objectTools')
 tools.dataset.context='yes'
 tools.style.left=Math.max(6,Math.min(e.clientX,window.innerWidth-tools.offsetWidth-8))+'px'
 tools.style.top=Math.max(6,Math.min(e.clientY,window.innerHeight-tools.offsetHeight-8))+'px'
}
document.addEventListener?.('pointerdown',e=>{
 if($('objectTools').dataset.context==='yes'&&!e.target.closest('#objectTools'))closeContext()
})
window.addEventListener('resize',closeContext)
window.addEventListener('blur',closeContext)
function editorKey(e){
 if(document.querySelector('dialog[open]'))return false
 if(e.key==='Escape'){
  if(full)return false
  if($('objectTools').dataset.context==='yes')closeContext()
  else if(sideOpen&&compact?.matches)panelState(false,true)
  else if(measuring)$('ruler').click()
  else if(get())$('deselect').click()
  else return false
  return true
 }
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.altKey||e.shiftKey||grab)return false
 const key=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey
 const id=ctrl?(key==='z'?'undo':key==='d'&&get()?'copy':null):
  !three&&(key==='m'?'ruler':get()&&key==='r'?'turn':get()&&key==='delete'?'remove':null)
 if(!id||$(id).hidden)return false
 e.preventDefault()
 if(!e.repeat&&!$(id).disabled)$(id).click()
 return true
}
