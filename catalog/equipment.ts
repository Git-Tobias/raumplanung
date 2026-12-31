const data:[string,number,number,number,number,number,string][]=[
['Power Rack',298,162,119,117,1,'ATX PRX-510-XS · 195 cm hoch. Die goldene 220-cm-Stange dreht sich mit dem Rack.'],
['Bank',276,162,64,130,1,'ATX MBX-610 · flach dargestellt.'],
['Echo Bike',43,76,75,140,0,'Rogue Echo V3 als Annahme.'],
['Zwift Ride',119,75,62,136,0,'KICKR CORE · geschätztes Außenmaß.'],
['RowErg',184,50,64,84,0,'PM5 · Standardbeine angenommen.'],
['14 KB',204,298,168,48,0,'Zwei Reihen am Boden · 3 Competition und 11 weitere Kugeln. Je 24 × 24 cm angenommen.'],
['Yaheetech',38,198,94,70,1,'94 × 33 × 30 cm, 7,7 kg. Mit Hex Bar und HQ Germany SZ-Stange vorläufig 70 cm tief. Fester Standort. Max. 136 kg angegeben, höhere Standlast unbestätigt.'],
['Hop-Sport',260,27,84,46,0,'HS-1008A · 46 cm Tiefe × 84 cm Breite × 66 cm Höhe. Unbeladen.'],
['Brandson',118,167,60,27,0,'Bodenventilator · 60 × 27 × 56 cm.'],
['5 KB',184,258,120,24,0,'Weitere fünf Kettlebells am Boden. Beide Gruppen zusammen wiegen 484 kg.']]

type Device=Item&{assembled?:boolean}
function stock(n=0):Device[]{
 const arr:Device[]=data.map(([name,x,z,w,d,r,info])=>({name,x,z,w,d,r,info,off:n===2}))
 if(n===1){arr[3].off=true;Object.assign(arr[4],{x:142,z:137,w:61,d:244,assembled:true});arr[8].x=38;arr[8].z=262;Object.assign(arr[9],{x:247,z:246,w:72,d:48})}
 return arr
}
function asFurniture(o:Device,i:number):Furn{
 return {...makeItem(slot('frei'),gymX+o.x*px,gymZ+o.z*px),name:o.name,gym:i,w:o.w,d:o.d,r:o.r,h:[195,45,140,130,o.assembled?103:148,33,185,66,56,33][i],color:'#396c69',off:o.off,assembled:o.assembled===true}
}
function gymArray(list:Furn[]):Device[]{
 return stock().map((d,i)=>{
  const a=list.find(a=>a.gym===i)
  return a?{...d,x:(a.x-gymX)/px,z:(a.z-gymZ)/px,r:a.r,off:a.off,w:a.w,d:a.d,assembled:a.assembled}:{...d,off:true}
 })
}
