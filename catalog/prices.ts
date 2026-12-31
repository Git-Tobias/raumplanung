// EUR quotes belong to the exact variant. The original source URL is in
// catalog/models.ts. Archived quotes from commit 28f493a are not live offers.
type Quote={eur:number,source:string}
const shopQuotes:Partial<Record<ModelId,Quote>>={
 'westwing-melva-203072':{eur:699,source:'Westwing 31.12.2026 · DEQ23WES46090-203072'},
 'kibek-2127760017':{eur:899,source:'Shoppreis vom 30.12.2026'},
 'homary-12774':{eur:329.99,source:'Früherer Shoppreis'},
 'westwing-melva-200415':{eur:1749,source:'Früherer Shoppreis'},
 'nooma-ande-fur1087':{eur:155,source:'Früherer Shoppreis'},
 'ikea-besta-59330715':{eur:135+50,source:'IKEA 31.12.2026 · LAPPVIKEN weiß 893.306.91 + Eichenplatte 804.963.65 (Annahme)'},
 'setago-jh27':{eur:134.99,source:'Früherer Shoppreis'},
 'mado-210308':{eur:52.99,source:'Früherer Shoppreis'},
 'ikea-varmblixt-80499199':{eur:39.99,source:'Früherer Shoppreis'},
 'zara-6152047712':{eur:59.99,source:'Früherer Shoppreis'}
}
function shopQuote(a:Furn){
 return a.gym===undefined?shopQuotes[definitions[a.k].id]:undefined
}
function purchasePrice(a:Furn){
 if(a.off||!a.toBuy)return undefined
 return a.price??shopQuote(a)?.eur
}
function priceSummary(list:Furn[]){
 let owned=0,pending=0,missing=0,cents=0
 for(const item of list){
  if(item.off)continue
  if(!item.toBuy){owned++;continue}
  pending++
  const price=purchasePrice(item)
  if(price===undefined)missing++
  else cents+=Math.round(price*100)
 }
 return {owned,pending,missing,cents}
}
// Accept decimal commas, decimal points and correctly grouped German amounts.
function readEuro(text:string){
 const raw=text.trim()
 if(!raw)return undefined
 const amount=/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)?raw.replaceAll('.',''):raw
 if(!/^\d+([.,]\d{1,2})?$/.test(amount))return NaN
 const n=Number(amount.replace(',','.'))
 return n<=1e8?n:NaN
}
