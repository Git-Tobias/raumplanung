// Coordinates follow the supplied drawing. Furniture dimensions are in centimetres.
// This is the only selected plan. Keep its id on revisions, change it on replacement.
const planId:string='wohnung08'
// Living, sport and bathroom area references imply 0.8297, 0.8290 and
// 0.8302 drawing units/cm. One isotropic scale across all views and surfaces.
const px=.83, H=290 // drawing units per cm, ceiling height in cm
const planNumber='08'
const planNote='Dachterrasse im 1. OG · Die Wohnzimmertür führt auf das Deck. Belag, Brüstung und Einrichtung sind aus den Luftbildern abgeleitet. Die Maße sind Schätzwerte.'
type Start=[number,number,number]
type Finish='slate'|'living'|'gym'|'tile'|'deck'
type Corner=[number,number]
type Terrace={
 deck:Region[],gravel:Region[],corner:Region,edge:Corner[],rail:Corner[],
 plants:[number,number,number,number][],north:number,board:number,railHeight:number,
 bounds:Region,northMark:Corner
}
type Door=[number,number,number,number,number,number]
type Region=[number,number,number,number]
// A built-in shower across the window end of a room, viewed towards +X.
// The width follows the walls. Depth, glass height and right leaf are estimates in cm.
type Shower={depth:number,height:number,door:number}
// Six interior views. Positions follow the plan. Profile sections, heights,
// board module, radiator sizes and finishes are visual estimates, not surveys.
// The long axis of the floor runs towards the terrace. Keep fixtures separate
// from removable furniture, even when the owner empties a room.
type Interior={
 glazing:{sill:number,head:number,panes:number,face:1|-1,fixed?:boolean}[],
 radiators:Region[],beam:Region,backPanel:Region,kitchenOpening:Region
}
type Zone={interior?:Interior,lookDown?:number,outdoor?:Terrace,shower?:Shower,start:Start,finish:Finish,name:string,area:string,parts:Region[],label:[number,number],color:string}
const zones:Zone[]=[
 {name:'Wohn- & Esszimmer',start:[370,760,.084],lookDown:.083,finish:'living',area:'32,50',parts:[[165,171,333,360],[198,531,300,50],[176,581,322,276]],label:[354,496],color:'#f4ead8'},
 {name:'Sportzimmer',start:[758,421,-.53],finish:'gym',area:'12,26',parts:[[713,141,300,268],[713,409,94,41]],label:[850,254],color:'#e4eee6'},
 {name:'Flur',start:[586,549,Math.PI/2],finish:'living',area:'6,43',parts:[[508,459,299,102],[498,561,309,14],[498,575,164,63],[526,449,66,10],[722,449,68,10]],label:[598,560],color:'#f3f0e9'},
 {name:'Bad',start:[823,518,-Math.PI/2],finish:'tile',area:'3,32',parts:[[817,460,199,115]],label:[878,522],color:'#deeef1',
  shower:{depth:90,height:200,door:66}},
 {name:'Schlafzimmer',start:[763,842,-.5],finish:'living',area:'16,53',parts:[[673,585,343,332],[717,575,69,10]],label:[750,742],color:'#ede8f1'},
 {name:'Küche',start:[504,785,-1.81],lookDown:.39,finish:'slate',area:'5,70',parts:[[507,648,97,32],[507,680,155,236],[498,752,9,105]],label:[554,791],color:'#f6e5d8'}
]
const walls:Region[]=[
 [144,151,73,20],[445,151,81,20],[144,151,21,156],[144,447,21,84],[144,531,54,50],[144,581,32,48],[156,838,20,40],[156,857,51,21],[416,857,91,21],
 [498,151,28,308],[498,459,10,102],[498,638,9,114],[507,638,155,10],[487,857,19,80],[487,916,46,21],[624,916,113,21],[604,644,10,36],[604,676,58,5],[662,575,11,343],[662,575,55,10],[786,575,250,10],[1016,548,20,389],[920,917,116,20],
 [592,439,130,20],[692,121,21,338],[692,121,47,20],[947,121,87,20],[1013,121,21,309],[807,409,227,21],[807,409,20,51],[790,449,37,11],[807,459,10,34],[807,543,10,42],[807,440,229,20],[1016,440,20,32]
]
const windows2:Region[]=[[217,159,228,7],[153,307,7,140],[165,629,7,209],[207,859,143,7],[533,920,91,7],[737,920,183,7],[739,130,208,7],[1021,472,7,76]]
// Hinge, closed leaf vector, open leaf vector.
const doors:Door[]=[[526,449,66,0,0,66],[722,450,68,0,0,68],[812,493,0,50,-50,0],[786,580,-69,0,0,-69],[416,863,-66,0,0,-66]]
zones[0].interior={
 // Window order matches windows2. The gym uses its original frame and trim.
 glazing:[
  {sill:83,head:244,panes:2,face:1},{sill:83,head:244,panes:1,face:1},
  {sill:83,head:244,panes:2,face:1},{sill:83,head:244,panes:1,face:-1,fixed:true},
  {sill:106,head:244,panes:1,face:-1},{sill:90,head:244,panes:2,face:-1}
 ],
 radiators:[[245,171,168,8.5],[176,654,10,162]],
 beam:[198,544,300,14],backPanel:[661,682,1,232],kitchenOpening:[498,752,9,105]
}
const suggestions=[[42,43,50,51,52,53,54,0,1,2,41,40,3,4,5,6,7,8],[6,19,32,35,36,33],[17,18,19,13],[20,21,22,25],[10,12,11,13,9],[44,45,46,47,48,49,26,27,28,29,30,31,7,8]]
// Retain historic slots as restore targets and for matching pre-cleanup drafts.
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
 list[1].off=true // Keep the extension restorable and the other item indices stable.
 put(2,270,180,111,107)
 list.push({...makeItem(homary,309,335),seed:homaryId})
 put(4,457,240,39,156,1);put(5,464,423,32,120,1);put(6,165,467,39,63,3)
 put(13,198,540,82,65);put(5,458,671,38,72,1);put(7,247,637,84,147,1)
 put(8,269,621,40,49);put(8,269,752,40,49,2);put(8,230,691,49,40,3);put(8,299,691,49,40,1)
 // Keep the former children’s room items available in the archive.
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

// The two north-up photos show the same east façade. At the roof ends
// (439,125)→(406,430) and (617,200)→(569,636) give 6.2° east of north.
// Rectify each image against the 880-unit long face. The deck projects
// ~348–358 units, the front gravel bed another ~205–220. Shadowed ends
// and roof overhangs limit accuracy. Never publish the original photos.
const deckLeft=185, deckRight=982, houseFront=937, doorFront=878, returnX=487
const deckFront=1290 // 353 drawing units from the projecting façade
const deck:Region[]=[
 [deckLeft,houseFront,deckRight-deckLeft,deckFront-houseFront],
 [deckLeft,doorFront,returnX-deckLeft,houseFront-doorFront]
]
const terrace:Terrace={
 deck, north:83.8, northMark:[609,263], board:14.5, railHeight:100,
 bounds:[100,doorFront,936,1500-doorFront],
 // The south-east corner is cut off, the long outer edge has a short offset.
 gravel:[[100,878,85,deckFront-878],[982,937,54,deckFront-937],
  [100,deckFront,936,1390-deckFront],[192,1390,844,92],[370,1482,666,18]],
 corner:[100,1390,92,92],
 edge:[[156,878],[100,878],[100,1390],[192,1482],[370,1482],[370,1500],[1036,1500],[1036,937]],
 rail:[[deckLeft,doorFront],[deckLeft,deckFront],[deckRight,deckFront],[deckRight,houseFront]],
 // Cluster centres in the four dark groups on the stone bed, sizes estimated in cm.
 plants:[[230,1388,48,57],[266,1367,43,78],[444,1404,44,55],[482,1423,44,88],
 [623,1395,46,74],[656,1424,34,49],[838,1410,53,95],[878,1390,37,56]]
}
const deckArea=deck.reduce((sum,[,,w,d])=>sum+w*d,0)/(100*px)**2
zones.push({name:'Dachterrasse',finish:'deck',area:'ca. '+deckArea.toFixed(1).replace('.',','),
 parts:deck,outdoor:terrace,label:[717,1100],start:[385,962,-2.16],color:'#c28b61'})
suggestions.push([38,39,33,19,36,2,7,8,32])
// Legacy terrace examples stay in the archive with their original IDs.
additions.push({id:'deck-table',k:38,x:380,z:1092,r:1})
for(const x of [295,465])for(const z of [1041,1092,1143]){
 additions.push({id:'deck-seat-'+x+'-'+z,k:39,x,z,r:x<380?3:1})
}


// Kibek 2127760017, Hellbeige. Default coffee table centre, long edge along sofa.
additions.push({id:'living-kibek-2127760017',k:40,x:309,z:335,r:0})
// Homary 12774, centred on the existing rug. Use the same ID in older plans.
additions.push({id:'living-homary-12774',k:41,x:309,z:335,r:0})
// Westwing Melva opposite the TV. Centre line shared with the rug and table.
additions.push({id:'living-westwing-200415',k:42,x:210,z:335,r:3})
// Window end of the Melva, upright facing the window.
additions.push({id:'living-nooma-fur1087',k:43,x:222,z:213,r:0})

// Two kitchen photos. Approximate runs in the existing recess and along
// the east and window walls. Front of the east run faces the doorway.
additions.push({id:'kitchen-fridge',k:44,x:534,z:679,r:0})
let cabinetStart=681.4
for(const [k,width] of [[45,45],[46,60],[47,55],[48,62]]){
 additions.push({id:'kitchen-'+k,k,x:661-30*px,z:cabinetStart+width*px/2,r:1})
 cabinetStart+=width*px
}
additions.push({id:'kitchen-window',k:49,x:661-92.5*px,z:cabinetStart+30*px,r:2})

// Living room, 31.12.2026. Facing the Melva, leaving the passage clear.
// Lamps are placed relative to the actual tabletop in each saved draft.
additions.push(
 {id:'living-besta-59330715',k:50,x:479,z:335,r:1},
 {id:'living-setago-jh27',k:51,x:222,z:213,r:0},
 {id:'living-mado-210308',k:52,x:497.1,z:335,r:1},
 {id:'living-varmblixt-80499199',k:53,x:479,z:384.8,r:1},
 {id:'living-zara-6152047712',k:54,x:479,z:285.2,r:1})
