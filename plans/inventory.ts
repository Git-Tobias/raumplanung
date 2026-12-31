// Historic slots for matching old drafts before compacting their inventory.
function furnished(){
 const list:Furn[]=[]
 function put(k:number,x:number,y:number,w:number,d:number,r=0,name=''){
  const item=makeItem(k,x+w/2,y+d/2)
  Object.assign(item,{w:Math.round((r%2?d:w)/px),d:Math.round((r%2?w:d)/px),r,name:name||item.name})
  list.push(item)
 }
 const sofa=additions.find(a=>a.id===melvaId)!
 list.push({...makeItem(sofa.k,sofa.x,sofa.z),r:sofa.r,seed:sofa.id})
 put(1,230,202,40,89,0,'Sofaverlängerung')
 list[1].off=true // Former extension of the example sofa.
 put(2,270,180,111,107)
 const table=additions.find(a=>a.id===homaryId)!
 list.push({...makeItem(table.k,table.x,table.z),r:table.r,seed:table.id})
 put(4,457,240,39,156,1);put(5,464,423,32,120,1);put(6,165,467,39,63,3)
 put(13,198,540,82,65);put(5,458,671,38,72,1);put(7,247,637,84,147,1)
 put(8,269,621,40,49);put(8,269,752,40,49,2);put(8,230,691,49,40,3);put(8,299,691,49,40,1)
 // Former children’s room, including archived items.
 put(9,713,146,72,173);put(14,955,174,55,101,1);put(11,967,275,43,134,1);put(13,861,359,106,50,2);put(12,805,372,53,37,2)
 put(17,615,464,80,37);put(20,819,460,75,32)
 put(10,810,693,200,173,1);put(11,824,587,168,62);put(12,989,649,27,40);put(4,674,594,41,123,3);put(13,674,780,50,129,3)
 put(26,507,650,53,61);put(27,626,683,36,182,1,'Küchenzeile rechts');put(29,605,714,21,48,1);put(28,605,762,21,103,1);put(27,507,865,150,51,2,'Küchenzeile am Fenster')
 for(const a of list)if(gymFocus(whichRoom(a)))a.off=true
 return list
}

// New items for this address get a permanent id. Removed entries stay removed locally.
type Addition={id:string,k:number,x:number,z:number,r:0|1|2|3}
const additions: Addition[]=[]

// Kibek 2127760017, Hellbeige. Default coffee table centre, long edge along sofa.
additions.push({id:'living-kibek-2127760017',k:slot('kibek-2127760017'),x:309,z:335,r:0})
// Homary 12774, centred on the existing rug. Use the same ID in older plans.
additions.push({id:'living-homary-12774',k:slot('homary-12774'),x:309,z:335,r:0})
// Westwing Melva opposite the TV. Centre line shared with the rug and table.
additions.push({id:'living-westwing-200415',k:slot('westwing-melva-200415'),x:210,z:335,r:3})
// Window end of the Melva, upright facing the window.
additions.push({id:'living-nooma-fur1087',k:slot('nooma-ande-fur1087'),x:222,z:213,r:0})

// Two kitchen photos. Approximate runs in the existing recess and along
// the east and window walls. Front of the east run faces the doorway.
additions.push({id:'kitchen-fridge',k:slot('kueche-kuehlschrank'),x:534,z:679,r:0})
let cabinetStart=681.4
for(const id of ['kueche-mikrowelle','kueche-backofen','kueche-spueler','kueche-spuele'] as const){
 const k=slot(id),width=catalog[k][2]
 additions.push({id:'kitchen-'+k,k,x:661-30*px,z:cabinetStart+width*px/2,r:1})
 cabinetStart+=width*px
}
additions.push({id:'kitchen-window',k:slot('kueche-fenster'),x:661-92.5*px,z:cabinetStart+30*px,r:2})

// Living room, 31.12.2026. Facing the Melva, leaving the passage clear.
// Lamps are placed relative to the actual tabletop in each saved draft.
additions.push(
 {id:'living-besta-59330715',k:slot('ikea-besta-59330715'),x:479,z:335,r:1},
 {id:'living-setago-jh27',k:slot('setago-jh27'),x:222,z:213,r:0},
 {id:'living-mado-210308',k:slot('mado-210308'),x:497.1,z:335,r:1},
 {id:'living-varmblixt-80499199',k:slot('ikea-varmblixt-80499199'),x:479,z:384.8,r:1},
 {id:'living-zara-6152047712',k:slot('zara-6152047712'),x:479,z:285.2,r:1})

// Window end, 2 cm gap to the sofa. Clear of the open Homary tray.
additions.push({id:'living-westwing-203072',k:melvaStool,x:301.715,z:266.11,r:0})
