const euros=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'})
const filters=['showAll','showBuy','showOwned']
let priceFilter=0,editingItem=null
function priceCaption(item){
 const value=purchasePrice(item)
 return value==null?'Preis ergänzen':euros.format(value)
}
function priceNote(item){
 if(item.price!=null)return 'Eigener Preis'
 return shopQuote(item)?.source??'Preis fehlt'
}
function subtotal({cents,pending,missing}){
 return pending===missing?'Preis offen':euros.format(cents/100)
}
function updatePriceControls(active,scope){
 const item=get(),summary=priceSummary(active)
 $('cost').hidden=!summary.pending
 $('cost').textContent=summary.pending?scope+' · '+subtotal(summary)+(summary.missing?' · '+summary.missing+' offen':''):''
 $('buyItem').checked=!!item?.toBuy
 $('editPrice').hidden=!item?.toBuy
 $('editPrice').textContent=item?.toBuy?priceCaption(item)+' · '+priceNote(item):''
 if($('priceList').open)renderPrices()
}
function priceRow(a,i){
 const buy=!!a.toBuy,name=safe(a.name)
 const amount=buy?'<button data-amount="'+i+'" aria-label="'+priceCaption(a)+' · Preis bearbeiten für '+name+'">'+
  priceCaption(a)+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4"/></svg></button>':''
 return '<div class="priceRow" data-buy="'+buy+'"><label class="buyLabel">'+
  '<input type="checkbox" class="buySwitch" role="switch" aria-label="Noch kaufen · '+name+'" data-buy-index="'+i+'"'+(buy?' checked':'')+'>'+
  '<span><strong>'+name+'</strong><small>'+(buy?'Noch kaufen · '+safe(priceNote(a)):'Vorhanden')+'</small></span></label>'+amount+'</div>'
}
function renderPrices(){
 const room=Number($('priceRoom').value),visible=[],groups=new Map()
 for(const [i,item] of items.entries()){
  if(item.off)continue
  const n=whichRoom(item)
  if(room>=0&&n!==room)continue
  visible.push(item)
  if(priceFilter===1&&!item.toBuy||priceFilter===2&&item.toBuy)continue
  if(!groups.has(n))groups.set(n,[])
  groups.get(n).push(i)
 }
 const totals=priceSummary(visible),{owned,pending,missing}=totals
 const label=missing?'Bekannte Kosten':'Geplante Kosten'
 const amount=pending?subtotal(totals):euros.format(0)
 $('budget').innerHTML='<div><small>'+label+'</small><strong>'+amount+'</strong></div>'+
  '<div>'+pending+' noch zu kaufen<br>'+owned+' vorhanden</div>'+
  (missing?'<small class="missing">'+(missing===1?'1 Preis fehlt':missing+' Preise fehlen')+' · in der Summe nicht enthalten</small>':'')
 filters.forEach((id,i)=>$(id).setAttribute('aria-pressed',String(i===priceFilter)))
 $('priceTip').hidden=pending>0||!visible.length
 let html=''
 for(const n of [...zones.keys(),-1]){
  const ids=groups.get(n)
  if(!ids)continue
  const part=priceSummary(ids.map(i=>items[i]))
  html+='<section><h3>'+safe(zones[n]?.name??'Außerhalb')+
   (part.pending&&room<0?'<span>'+subtotal(part)+'</span>':'')+'</h3>'+
   ids.map(i=>priceRow(items[i],i)).join('')+'</section>'
 }
 $('priceRows').innerHTML=html||'<p class="emptyPrice">'+(!visible.length?'Hier sind keine Möbel platziert.':
  priceFilter===1?'Keine offenen Käufe.':'Keine vorhandenen Möbel.')+'</p>'
}
function openPrices(){
 $('priceRoom').innerHTML=option(-1,'Ganze Wohnung')+choices
 $('priceRoom').value=zone
 priceFilter=0
 renderPrices()
 $('priceList').showModal()
 $('priceRows').scrollTop=0
}
$('prices').onclick=$('cost').onclick=openPrices
$('closePrices').onclick=()=>$('priceList').close()
$('priceRoom').onchange=()=>{renderPrices();$('priceRows').scrollTop=0}
filters.forEach((id,i)=>$(id).onclick=()=>{priceFilter=i;renderPrices();$('priceRows').scrollTop=0})

// Use the same undo and save path as furniture edits, without rebuilding the scene.
function priceChange(fn){
 remember()
 fn()
 save()
 $('undo').disabled=false
 $('mobileStatus').textContent=$('saved').textContent
 updatePriceControls(roomItems(),zone<0?'Gesamt':zones[zone]?.outdoor?'Terrasse':'Raum')
}
function setPurchase(i,enabled){
 const item=items[i]
 if(!item||item.off||!!item.toBuy===enabled)return
 priceChange(()=>{if(enabled)item.toBuy=true;else delete item.toBuy})
}
$('buyItem').onchange=e=>setPurchase(selected,e.target.checked)
$('priceRows').onchange=e=>{
 const i=e.target.dataset.buyIndex
 if(i===undefined)return
 setPurchase(+i,e.target.checked)
 const list=$('priceRows')
 const target=list.querySelector('[data-buy-index="'+i+'"]')||list.querySelector('[data-buy-index]')||$(filters[priceFilter])
 target.focus({preventScroll:true})
}
function openAmount(item){
 if(!item?.toBuy||item.off)return
 editingItem=item
 const quote=shopQuote(item)
 $('priceName').textContent=item.name
 $('price').value=String(purchasePrice(item)??'').replace('.',',')
 $('priceError').textContent=''
 $('priceOrigin').textContent=quote?quote.source+' · '+euros.format(quote.eur)+'. Leer speichern, um diesen Wert zu verwenden.':'Leer speichern, um den Preis als offen zu markieren.'
 $('priceEditor').showModal()
 $('price').select()
}
$('priceRows').onclick=e=>{
 const button=e.target.closest('[data-amount]')
 if(button)openAmount(items[+button.dataset.amount])
}
$('editPrice').onclick=()=>openAmount(get())
$('cancelPrice').onclick=()=>$('priceEditor').close()
$('priceEditor').onclose=()=>{editingItem=null;$('price').value='';$('priceOrigin').textContent=''}
$('amountForm').onsubmit=e=>{
 e.preventDefault()
 const value=readEuro($('price').value),item=editingItem
 if(Number.isNaN(value)){
  $('priceError').textContent='Bitte einen Betrag von 0 bis 100.000.000 € mit höchstens zwei Nachkommastellen eingeben.'
  return
 }
 const i=items.indexOf(item)
 if(i<0||!item?.toBuy||item.off){
  $('priceError').textContent='Das Möbelstück wurde geändert. Bitte öffne den Preis erneut.'
  return
 }
 if(value!==item.price&&!(item.price==null&&value===shopQuote(item)?.eur)){
  priceChange(()=>{if(value==null)delete item.price;else item.price=value})
 }
 $('priceEditor').close()
 if($('priceList').open)$('priceRows').querySelector('[data-amount="'+i+'"]')?.focus({preventScroll:true})
}
