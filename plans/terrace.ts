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
// Identify old terrace examples without adding them to new drafts.
const oldDeck: Addition[]=[]
oldDeck.push({id:'deck-table',k:38,x:380,z:1092,r:1})
for(const x of [295,465])for(const z of [1041,1092,1143]){
 oldDeck.push({id:'deck-seat-'+x+'-'+z,k:39,x,z,r:x<380?3:1})
}
