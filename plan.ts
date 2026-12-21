// Coordinates follow the supplied drawing. Furniture dimensions are in centimetres.
// This is the only selected plan. Keep its id on revisions, change it on replacement.
const planId:string='wohnung08'
const px=.825, H=290 // drawing units per cm, ceiling height in cm
const planNumber='08'
const planNote='Das Sportzimmer ersetzt das Kinderzimmer. Geräte und Möbel gehören zum selben Entwurf.'
type Start=[number,number,number]
type Finish='living'|'gym'|'tile'
type Door=[number,number,number,number,number,number]
type Region=[number,number,number,number]
type Zone={start:Start,finish:Finish,name:string,area:string,parts:Region[],label:[number,number],color:string}
const zones:Zone[]=[
 {name:'Wohn- & Esszimmer',start:[381,585,0],finish:'living',area:'32,50',parts:[[165,171,333,360],[198,531,300,50],[176,581,322,276]],label:[354,496],color:'#f4ead8'},
 {name:'Sportzimmer',start:[758,421,-.53],finish:'gym',area:'12,26',parts:[[713,141,300,268],[713,409,94,41]],label:[850,254],color:'#e4eee6'},
 {name:'Flur',start:[586,549,Math.PI/2],finish:'living',area:'6,43',parts:[[498,459,309,116],[498,575,164,63],[526,449,66,10],[722,449,68,10]],label:[598,560],color:'#f3f0e9'},
 {name:'Bad',start:[955,545,.9],finish:'tile',area:'3,32',parts:[[817,460,199,115]],label:[919,525],color:'#deeef1'},
 {name:'Schlafzimmer',start:[763,842,-.5],finish:'living',area:'16,53',parts:[[673,585,343,332],[717,575,69,10]],label:[750,742],color:'#ede8f1'},
 {name:'Küche',start:[553,819,0],finish:'living',area:'5,70',parts:[[507,648,97,32],[507,680,155,236],[498,752,9,105]],label:[554,791],color:'#f6e5d8'}
]
const walls:Region[]=[
 [144,151,73,20],[445,151,81,20],[144,151,21,156],[144,447,21,84],[144,531,54,50],[144,581,32,48],[156,838,20,40],[156,857,51,21],[416,857,91,21],
 [498,151,28,308],[498,459,10,54],[498,546,10,15],[498,638,9,114],[507,638,155,10],[487,857,19,80],[487,916,46,21],[624,916,113,21],[604,644,10,36],[604,676,58,5],[662,575,11,343],[662,575,55,10],[786,575,41,10],[873,575,163,10],[1016,548,20,389],[920,917,116,20],
 [592,439,130,20],[692,121,21,338],[692,121,47,20],[947,121,87,20],[1013,121,21,309],[807,409,227,21],[807,409,20,51],[790,449,37,11],[807,459,10,34],[807,543,10,42],[807,440,229,20],[1016,440,20,32]
]
const windows2:Region[]=[[217,159,228,7],[153,307,7,140],[165,629,7,209],[207,859,143,7],[533,920,91,7],[737,920,183,7],[739,130,208,7],[1021,472,7,76],[827,577,46,6]]
// Hinge, closed leaf vector, open leaf vector.
const doors:Door[]=[[526,449,66,0,0,66],[722,450,68,0,0,68],[812,493,0,50,-50,0],[786,580,-69,0,0,-69],[416,863,-66,0,0,-66]]
const suggestions=[[0,1,2,3,4,5,6,7,8],[9,11,14,15,16,37,6],[17,18,19,13],[20,21,22,23,24,25],[10,12,11,13,9],[26,27,28,29,30,31,7,8]]
function furnished(){
 const list:Furn[]=[]
 function put(k:number,x:number,y:number,w:number,d:number,r=0,name=''){
  const item=makeItem(k,x+w/2,y+d/2)
  Object.assign(item,{w:Math.round((r%2?d:w)/px),d:Math.round((r%2?w:d)/px),r,name:name||item.name})
  list.push(item)
 }
 put(0,165,186,65,276,3);put(1,230,202,43,89,0,'Sofaverlängerung');put(2,270,180,111,107)
 put(3,281,287,56,96,1);put(4,457,240,39,156,1);put(5,464,423,32,120,1);put(6,165,467,39,63,3)
 put(13,198,540,82,65);put(5,458,671,38,72,1);put(7,247,637,84,147,1)
 put(8,269,621,40,49);put(8,269,752,40,49,2);put(8,230,691,49,40,3);put(8,299,691,49,40,1)
 // Keep the former children’s room items available in the archive.
 put(9,713,146,72,173);put(14,955,174,55,101,1);put(11,967,275,43,134,1);put(13,861,359,106,50,2);put(12,805,372,53,37,2)
 put(17,615,464,80,37);put(20,819,460,75,32)
 put(10,810,693,200,173,1);put(11,824,587,168,62);put(12,989,649,27,40);put(4,674,594,41,123,3);put(13,674,780,50,129,3)
 put(26,507,650,53,61);put(27,626,683,36,197,1,'Küchenzeile rechts');put(29,605,714,21,48,1);put(28,605,762,21,103,1);put(27,506,864,150,52,2,'Küchenzeile am Fenster')
 for(const a of list)if(gymFocus(whichRoom(a)))a.off=true
 return list
}

// New items for this address get a permanent id. Removed entries stay removed locally.
type Addition={id:string,k:number,x:number,z:number,r:0|1|2|3}
const additions: Addition[]=[]
