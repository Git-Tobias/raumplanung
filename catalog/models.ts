type ModelKind='melvaStool'|'besta'|'portable'|'print'|'kitchen'|'ande'|'melva'|'trayTable'|'sofa'|'pad'|'table'|'tv'|'cab'|'shelf'|'chair'|'bed'|'sink'|'wc'|'shower'|'tub'|'washer'|'fridge'|'hob'|'rug'|'plant'|'lamp'|'patioTable'|'patioChair'
type Spec=[name:string,kind:ModelKind,width:number,depth:number,height:number,color:string]
const maxItems=500

// Array order is the wire format of existing variants and links. Append only.
// Keys and product notes are independent of editable display names.
type ModelDefinition={
 id:string, spec:Spec, source:'Beispiel'|'Produkt'|'Fotos', product?:string,
 top?:'flat'|'circle'|'tray', topRatio?:number, edgeCm?:number, onRug?:boolean, countertop?:boolean, drawers?:number
}
const definitions=[
 {id:'sofa', spec:['Sofa','sofa',220,90,84,'#79a69d'], source:'Beispiel'},
 {id:'ottomane', spec:['Ottomane','pad',90,110,44,'#79a69d'], source:'Beispiel'},
 {id:'sessel', spec:['Sessel','sofa',85,85,89,'#cd9272'], source:'Beispiel'},
 {id:'couchtisch', spec:['Couchtisch','table',110,65,43,'#c79c70'], source:'Beispiel', top:'flat'},
 {id:'tv-board', spec:['TV-Board','tv',180,45,52,'#ba9166'], source:'Beispiel'},
 {id:'sideboard', spec:['Sideboard','cab',140,45,85,'#d9b688'], source:'Beispiel'},
 {id:'regal', spec:['Regal','shelf',90,35,180,'#c99c71'], source:'Beispiel'},
 {id:'esstisch', spec:['Esstisch','table',160,90,76,'#cda373'], source:'Beispiel', top:'flat'},
 {id:'stuhl', spec:['Stuhl','chair',46,50,86,'#75a59a'], source:'Beispiel'},
 {id:'einzelbett', spec:['Einzelbett','bed',90,200,65,'#8faabc'], source:'Beispiel'},
 {id:'doppelbett', spec:['Doppelbett','bed',180,200,85,'#90a8bd'], source:'Beispiel'},
 {id:'kleiderschrank', spec:['Kleiderschrank','cab',180,60,220,'#c3aea0'], source:'Beispiel'},
 {id:'nachttisch', spec:['Nachttisch','cab',45,42,50,'#c29b79'], source:'Beispiel', drawers:2},
 {id:'kommode', spec:['Kommode','cab',100,48,90,'#cea87e'], source:'Beispiel', top:'flat', drawers:3},
 {id:'schreibtisch', spec:['Schreibtisch','table',140,70,75,'#bf9d72'], source:'Beispiel'},
 {id:'buerostuhl', spec:['Bürostuhl','chair',64,64,108,'#779194'], source:'Beispiel'},
 {id:'spielzeugkiste', spec:['Spielzeugkiste','pad',80,40,45,'#d9a669'], source:'Beispiel'},
 {id:'garderobe', spec:['Garderobe','cab',90,45,190,'#b49a7e'], source:'Beispiel'},
 {id:'schuhschrank', spec:['Schuhschrank','cab',90,33,96,'#ceaa82'], source:'Beispiel', drawers:3},
 {id:'sitzbank', spec:['Sitzbank','pad',100,40,45,'#839c88'], source:'Beispiel'},
 {id:'waschtisch', spec:['Waschtisch','sink',90,45,85,'#b8ced2'], source:'Beispiel'},
 {id:'badschrank', spec:['Badschrank','cab',55,38,172,'#a1bec4'], source:'Beispiel'},
 {id:'wc', spec:['WC','wc',40,65,46,'#c2d6dc'], source:'Beispiel'},
 {id:'dusche', spec:['Dusche','shower',90,90,10,'#aed1d8'], source:'Beispiel'},
 {id:'badewanne', spec:['Badewanne','tub',170,75,60,'#a8cbd3'], source:'Beispiel'},
 {id:'waschmaschine', spec:['Waschmaschine','washer',60,60,85,'#afc2c7'], source:'Beispiel'},
 {id:'kuehlschrank', spec:['Kühlschrank','fridge',65,70,190,'#afbdc0'], source:'Beispiel'},
 {id:'kuechenzeile', spec:['Küchenzeile','cab',180,60,91,'#b8aa96'], source:'Beispiel', countertop:true},
 {id:'spuele', spec:['Spüle','sink',80,60,91,'#a0b7bc'], source:'Beispiel'},
 {id:'herd', spec:['Herd','hob',60,60,91,'#67767a'], source:'Beispiel'},
 {id:'geschirrspueler', spec:['Geschirrspüler','washer',60,60,85,'#b1bfc1'], source:'Beispiel'},
 {id:'insel', spec:['Kücheninsel','cab',140,80,92,'#bf9367'], source:'Beispiel', top:'flat', countertop:true},
 {id:'teppich', spec:['Teppich','rug',200,140,2,'#d4ab93'], source:'Beispiel'},
 {id:'pflanze', spec:['Pflanze','plant',42,42,98,'#67997c'], source:'Beispiel'},
 {id:'frei', spec:['Freies Möbel','cab',80,50,80,'#b1a3b7'], source:'Beispiel'},
 {id:'stehlampe', spec:['Stehlampe','lamp',38,38,155,'#e1b45c'], source:'Beispiel'},
 {id:'hocker', spec:['Hocker','pad',42,42,45,'#be997d'], source:'Beispiel'},
 {id:'wickeltisch', spec:['Wickeltisch','cab',95,77,97,'#bcac97'], source:'Beispiel', drawers:3},
 {id:'terrassentisch', spec:['Terrassentisch','patioTable',180,90,75,'#bf936b'], source:'Beispiel'},
 {id:'gartenstuhl', spec:['Gartenstuhl','patioChair',54,57,84,'#556865'], source:'Beispiel'},
 {id:'kibek-2127760017', spec:['Kibek Bodensee · Wollteppich Hellbeige','rug',200,250,1,'#eee2cf'], source:'Produkt', product:'https://www.kibek.de/p/2127760017/bodensee'},
 {id:'homary-12774', spec:['Homary · Runder Couchtisch Natur','trayTable',60,60,40,'#cb955e'], source:'Produkt', product:'https://de.homary.com/lditem/modern-round-wood-rotating-tray-coffee-table-with-storage-metal-legs-in-natural-12774.html', top:'tray', topRatio:.833, edgeCm:2, onRug:true},
 {id:'westwing-melva-200415', spec:['Westwing Melva · 3-Sitzer · Webstoff Off-White','melva',238,101,75,'#eee6d9'], source:'Produkt', product:'https://www.westwing.de/sofa-melva-3-sitzer-156176.html', onRug:true},
 {id:'nooma-ande-fur1087', spec:['noo.ma Ande · Frosty Blue','ande',40,40.8,57,'#8298b8'], source:'Produkt', product:'https://noo.ma/de/products/ande-side-table-frosty-blue', top:'circle', topRatio:55/57, onRug:true},
 {id:'kueche-kuehlschrank', spec:['Kühl-Gefrierkombination · Edelstahl','kitchen',60,68,198,'#bdbbb8'], source:'Fotos'},
 {id:'kueche-mikrowelle', spec:['Auszüge · Mikrowelle und Oberschrank','kitchen',45,60,231,'#eee3d1'], source:'Fotos'},
 {id:'kueche-backofen', spec:['Backofen · Kochfeld und Abzug','kitchen',60,60,246,'#eee3d1'], source:'Fotos'},
 {id:'kueche-spueler', spec:['Geschirrspüler · Glasoberschrank','kitchen',55,60,231,'#eee3d1'], source:'Fotos'},
 {id:'kueche-spuele', spec:['Spüle · Armatur und Glasoberschrank','kitchen',62,60,231,'#eee3d1'], source:'Fotos'},
 {id:'kueche-fenster', spec:['Fensterzeile · Ecke und Unterschränke','kitchen',185,60,231,'#eee3d1'], source:'Fotos'},
 {id:'ikea-besta-59330715', spec:['IKEA BESTÅ · Weiß mit Eichenplatte','besta',180,42,40.2,'#c5935e'], source:'Produkt', product:'https://www.ikea.com/de/de/p/besta-tv-bank-mit-tueren-weiss-lappviken-weiss-s89330691/', top:'flat', onRug:true},
 {id:'setago-jh27', spec:['&Tradition SETAGO JH27 · Cognac, Weiß, Blau','portable',18,18,22,'#ac5934'], source:'Produkt', product:'https://www.breuninger.com/de/marken/andtradition/tischleuchte-setago-jh27/1001659416/p/?variant=7f55fb30d1594cd88fce70692fd79718'},
 {id:'mado-210308', spec:['MADO Nine Moods · 50 × 70 cm','print',50,2,70,'#bd8b59'], source:'Produkt', product:'https://www.westwing.de/poster-nine-moods-163013.html?simple=DEQ24MAD48206-210308'},
 {id:'ikea-varmblixt-80499199', spec:['IKEA VARMBLIXT · Glas Orange','portable',30,30,11,'#eb792b'], source:'Produkt', product:'https://www.ikea.com/de/de/p/varmblixt-tisch-wandleuchte-led-orange-glas-rund-80499199/'},
 {id:'zara-6152047712', spec:['Zara Home · Steingut und Leinen · Off-White','portable',24,24,27,'#e5daca'], source:'Produkt', product:'https://www.zarahome.com/de/kleine-steinguttischlampe-l46152047'},
 {id:'westwing-melva-203072', spec:['Westwing Melva · XL-Hocker · Webstoff Off-White','melvaStool',116,72,45,'#eee6d9'], source:'Produkt', product:'https://www.westwing.de/xl-hocker-melva-158008.html?simple=DEQ23WES46090-203072', onRug:true},
] as const satisfies readonly ModelDefinition[]
type ModelId=typeof definitions[number]['id']
const models:readonly ModelDefinition[]=definitions
const catalog:readonly Spec[]=models.map(m=>m.spec)
const slots=new Map(models.map((m,i)=>[m.id,i]))
function slot(id:ModelId){
 const k=slots.get(id)
 if(k===undefined)throw Error('Modell fehlt: '+id)
 return k
}
type Furn={lit?:boolean,mount?:number,trayOpen?:boolean,seed?:string,gym?:number,assembled?:boolean,toBuy?:boolean,price?:number,product?:string,name:string,k:number,x:number,z:number,w:number,d:number,h:number,r:number,color:string,off:boolean}
// Manufacturer dimensions and height on 30.12.2026.
// Yarn colours and the scale of the woven loops are visual approximations.
const bodensee=slot('kibek-2127760017')
// Homary DE 12774. Dimensioned drawing and specs: Ø600 × 400 mm including
// the pin (listing headline rounds to 61 cm). Checked on 30.12.2026.
const homary=slot('homary-12774'),homaryId='living-homary-12774'
// Westwing Collection DEQ23WES84556-200415, Webstoff Off White, 31.12.2026.
const melvaStool=slot('westwing-melva-203072')
const melva=slot('westwing-melva-200415'),melvaId='living-westwing-200415'
// noo.ma FUR1087, 31.12.2026. Drawing 400 × 408 × 570 mm, FAQ Ø25 mm.
const ande=slot('nooma-ande-fur1087'),andeId='living-nooma-fur1087'
// Manufacturer dimensions and selected variants.
// Poster SKU is the selected simple parameter, not the advertising campaign.
// Its frame depth and elevation are assumptions. No product images are stored.
const besta=slot('ikea-besta-59330715'),setago=slot('setago-jh27'),nineMoods=slot('mado-210308'),varmblixt=slot('ikea-varmblixt-80499199'),stoneware=slot('zara-6152047712')
const portable=(a:Furn)=>catalog[a.k][1]==='portable'
const isRug=(a:Furn)=>catalog[a.k][1]==='rug'
function makeItem(k:number,x:number,z:number):Furn{
 const [name,,w,d,h,color]=catalog[k]
 const def=models[k]
 return {k,name,x,z,w,d,h,color,r:0,off:false,...(def.product?{product:def.product}:{}),
  ...(def.spec[1]==='print'?{mount:112}:{}),...(def.spec[1]==='portable'?{lit:true}:{})}
}
