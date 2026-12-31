// Coordinates follow the supplied drawing. Furniture dimensions are in centimetres.
// This is the only selected plan. Keep its id on revisions, change it on replacement.
const planId:string='wohnung08'
// Living, sport and bathroom area references imply 0.8297, 0.8290 and
// 0.8302 drawing units/cm. One isotropic scale across all views and surfaces.
const px=.83, H=290 // drawing units per cm, ceiling height in cm
const planNumber='08'
const planNote='Dachterrasse im 1. OG · Die Wohnzimmertür führt auf das Deck. Belag, Brüstung und Einrichtung sind aus den Luftbildern abgeleitet. Die Maße sind Schätzwerte.'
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
const suggestions=[[slot('westwing-melva-200415'),slot('westwing-melva-203072'),slot('nooma-ande-fur1087'),slot('ikea-besta-59330715'),slot('setago-jh27'),slot('mado-210308'),slot('ikea-varmblixt-80499199'),slot('zara-6152047712'),slot('sofa'),slot('ottomane'),slot('sessel'),slot('homary-12774'),slot('kibek-2127760017'),slot('couchtisch'),slot('tv-board'),slot('sideboard'),slot('regal'),slot('esstisch'),slot('stuhl')],
 [slot('regal'),slot('sitzbank'),slot('teppich'),slot('stehlampe'),slot('hocker'),slot('pflanze')],
 [slot('garderobe'),slot('schuhschrank'),slot('sitzbank'),slot('kommode')],
 [slot('waschtisch'),slot('badschrank'),slot('wc'),slot('waschmaschine')],
 [slot('doppelbett'),slot('nachttisch'),slot('kleiderschrank'),slot('kommode'),slot('einzelbett')],
 [slot('kueche-kuehlschrank'),slot('kueche-mikrowelle'),slot('kueche-backofen'),slot('kueche-spueler'),slot('kueche-spuele'),slot('kueche-fenster'),slot('kuehlschrank'),slot('kuechenzeile'),slot('spuele'),slot('herd'),slot('geschirrspueler'),slot('insel'),slot('esstisch'),slot('stuhl')]]
