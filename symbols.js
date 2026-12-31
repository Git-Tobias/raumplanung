function rectSvg(x,z,w,d,color,rx=0,more=''){return '<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+d+'" rx="'+rx+'" fill="'+color+'" '+more+'/>'}
function swatch(c,factor){return '#'+tint(parseInt(c.slice(1),16),factor).toString(16).padStart(6,'0')}
function symbolTransform(a){
 return 'translate('+a.x+' '+a.z+') rotate('+90*a.r+') translate('+(-a.w*px/2)+' '+(-a.d*px/2)+')'
}
function symbol(a,i){
 const w=a.w*px,d=a.d*px,k=catalog[a.k][1],tone=a.gym===8?'#141414':a.color
 const dark=swatch(tone,.71),light=swatch(tone,1.15),ivory='#fffaf0',metallic='#8da6ab',inkColor='#263b40',wood='#b28660'
 let out=''
 const patch=(x,y,b,h,c='#ffffff99',r=3,more='')=>out+=rectSvg(x*w,y*d,b*w,h*d,c,r,more)
 const oval=(x,y,b,h,c,more='')=>out+='<ellipse cx="'+x*w+'" cy="'+y*d+'" rx="'+b*w/2+'" ry="'+h*d/2+'" fill="'+c+'" '+more+'/>'
 const radius=Math.min(5,w/5,d/5)
 const cushion=(x,y,b,h,c,r=radius)=>{
  patch(x,y,b,h,c,r,'stroke="#14283244" stroke-width=".87"')
  patch(x,y,b,h,'url(#softLight)',r)
 }
 if(a.gym===undefined){
  const round=['portable','print','ande','trayTable','plant','lamp','wc','chair','patioChair'].includes(k)
  if(!round){
   out+=rectSvg(1.6,2.2,w+1,d+1,'#192e3433',radius)
   cushion(0,0,1,1,dark,k==='table'?3:radius)
  }else patch(0,0,1,1,'transparent')
  switch(k){
   case 'melvaStool':
    cushion(0,0,1,1,tone,5)
    patch(.016,.026,.968,.948,'none',5,'stroke="#78624d50" stroke-width=".6"')
    patch(.07,.048,.86,.018,'#fff9',1)
    break
   case 'melva':{
    // Two joined modules, 29 cm arms set back from the full-width front.
    const arm=29/238,back=29/101,depth=84/101
    for(const side of [0,.5]){
     const x=side?side:arm
     cushion(side+.001,back,.498,1-back,tone,7)
     cushion(x+.001,0,.499-arm,back,swatch(tone,.95),7)
     cushion(side?1-arm:0,0,arm,depth,tone,6)
     patch(x+.018,.035,.462-arm,.009,'#fff8',1)
     patch(x+.018,.268,.462-arm,.016,'#65523b25',1)
     patch(side+.023,.942,.454,.009,'#816c542e',1)
    }
    break
   }
   case 'besta':
    patch(0,0,1,1,tone,1)
    for(let i=1;i<7;i++)patch(.035,.124*i,.93,.01,'#986d4633',0)
    patch(.456,0,.088,.13,'#685c4d',1)
    for(let j=0;j<3;j++)patch(.002+j/3,.98,.329,.02,'#f9f9f6',0)
    break
   case 'print':
    patch(0,-2,1,5,'transparent',0)
    patch(0,0,1,1,tone,0)
    patch(.03,.78,.94,.22,'#803726',0)
    break
   case 'portable':{
    const ink='stroke="#413b3466" stroke-width=".64"'
    if(a.lit)oval(.5,.5,1.5,1.5,'#ffb63730','pointer-events="none"')
    if(a.k===varmblixt){
     oval(.5,.5,1,1,tone,ink);oval(.5,.47,.77,.77,'#ffbc6566')
     oval(.5,.5,.37,.37,'#a54721');oval(.5,.5,.27,.27,'#f8bc73')
    }else{
     oval(.5,.5,1,1,a.lit?'#ffe6b5':'#ece9e1',ink)
     oval(.5,.5,.54,.54,a.k===setago?'#fff9ee':tone,ink)
     if(a.k===stoneware)oval(.5,.5,.28,.28,ivory)
    }
    break
   }
   case 'kitchen':{
    const wood='#907967',steel='#bfc3c3'
    patch(0,0,1,1,models[a.k].id==='kueche-kuehlschrank'?tone:wood,1)
    if(models[a.k].id==='kueche-kuehlschrank'){
     patch(.01,.84,.98,.12,light,2);patch(.08,.95,.27,.04,dark,1)
    }else if(models[a.k].id==='kueche-backofen'){
     patch(.03,.07,.94,.86,'#252629',2)
     for(const x of [.27,.73])for(const y of [.29,.68]){
      const r=(x<.5)===(y<.5)?.34:.27
      oval(x,y,r,r,'none','stroke="#a5a9aa" stroke-width=".75"')
     }
     for(let i=0;i<4;i++)oval(.42+i*.06,.88,.025,.025,ivory)
    }else if(models[a.k].id==='kueche-spuele'){
     patch(.03,.19,.94,.75,steel,2)
     patch(.07,.24,.63,.64,'#697377',3)
     patch(.11,.29,.55,.54,'#959e9e',2)
     oval(.38,.57,.11,.11,inkColor)
     for(let i=0;i<7;i++)patch(.74,.26+i*.09,.19,.03,'#e5e6e3',1)
     patch(.35,.07,.06,.37,ivory,1)
    }else if(models[a.k].id==='kueche-mikrowelle'){
     patch(.025,.01,.95,.64,steel,1);patch(.07,.58,.68,.07,inkColor,1)
    }else if(models[a.k].id==='kueche-fenster'){
     for(const x of [.325,.66])patch(x,.83,.003,.17,dark,0)
    }
    patch(.01,.975,.98,.025,tone,0)
    break
   }
   case 'ande':{
    const centre=20.8/40.8
    oval(.53,centre+.04,1,40/40.8,'#192e3433')
    oval(.5,centre,1,40/40.8,tone,'stroke="#354964" stroke-width=".58"')
    oval(.5,centre,.98,39.2/40.8,'url(#softLight)')
    oval(.5,1.25/40.8,2.5/40,2.5/40.8,light,'stroke="#32465a" stroke-width=".62"')
    break
   }
   case 'trayTable':{
    const p=trayOffset(a)
    oval(.515,.53,1,1,'#33201838')
    oval(.5,.5,1,1,tone,'stroke="#604629" stroke-width=".8"')
    oval(.5,.5,.956,.956,dark)
    for(let i=0;i<3;i++){
     const t=-pi/2+i*2*pi/3
     oval(.5+.42*C(t),.5+.42*S(t),.021,.021,'#ddc69b')
    }
    const tx=.5+p.x,ty=.5+p.z
    oval(tx,ty,1,1,tone,'stroke="#745434" stroke-width=".75"')
    oval(tx,ty,.956,.956,light,'stroke="#9e7042" stroke-width=".55"')
    out+='<g transform="rotate('+(-p.turn*180/pi)+' '+tx*w+' '+ty*d+')">'
    for(let j=-5;j<=5;j++){
     const l=Math.sqrt(.45**2-(j*.08)**2)*w
     out+='<path d="M'+(tx*w-l)+' '+((ty+j*.08)*d)+' q'+l+' '+(j%2?1:-1)+' '+(2*l)+' 0" fill="none" stroke="#98582555" stroke-width=".48"/>'
    }
    out+='</g>'
    oval(.5+trayPivot,.5,.064,.064,ivory,'stroke="#80522f" stroke-width=".85"')
    break
   }
   case 'patioTable':
    patch(.01,.01,.98,.98,inkColor,2)
    for(let i=0;i<8;i++){
     patch(.017,.018+i*.122,.966,.113,i%2?tone:light,1)
     for(const x of [.065,.921])patch(x,.067+i*.122,.015,.022,inkColor,1)
    }
    break
   case 'patioChair':
    patch(.086,.045,.838,.933,'#1c35334d',4)
    patch(.048,.019,.904,.943,inkColor,4)
    cushion(.122,.196,.756,.719,tone,4)
    cushion(.065,.023,.87,.188,dark,2)
    for(const x of [.037,.885])patch(x,.116,.076,.778,wood,1)
    for(let i=0;i<5;i++)patch(.155,.3+i*.118,.69,.012,light,1)
    break
   case 'bed':{
    cushion(0,0,1,.083,tone)
    patch(.02,.081,.96,.895,'#e1dbcb')
    const n=a.w>125?2:1
    for(let i=0;i<n;i++)cushion(.056+i*.91/n,.097,.87/n,.185,ivory,6)
    cushion(.009,.289,.982,.7,tone)
    patch(.02,.301,.96,.096,light,2)
    patch(.025,.39,.95,.009,'#ffffffaa',0)
    patch(.009,.794,.982,.14,dark,1)
    for(const y of [.807,.917])patch(.01,y,.98,.008,'#fff9e4b8',0)
    break
   }
   case 'sofa':{
    const n=Math.max(1,Math.min(6,Math.round(a.w/76)))
    cushion(.005,.01,.99,.189,tone)
    for(let j=0;j<n;j++){
     cushion(.111+j*.784/n,.256,.762/n,.708,tone)
     cushion(.111+j*.784/n,.077,.762/n,.241,light)
     oval(.111+(j+.5)*.784/n,.216,.023/n,.04,dark)
    }
    for(const x of [.01,.895])cushion(x,.1,.095,.883,light)
    if(n>1)for(const [x,c,t] of [[.205,'#dfa781',-13],[.794,ivory,13]]){
     out+='<g transform="rotate('+t+' '+w*x+' '+d*.388+')">';cushion(x-.071,.262,.142,.258,c);out+='</g>'
    }
    break
   }
   case 'table':case 'shelf':case 'cab':case 'fridge':case 'tv':
    cushion(.007,.009,.986,.96,tone,3)
    if(k!=='fridge'){
     for(const y of [.16,.35,.57,.795])patch(.05,y,.9,.008,'#59371529',1)
     for(const y of [.117,.55,.72])patch(.19,y,.39,.009,'#ffffff32',1)
    }
    if(k==='cab'||k==='fridge'){
     const n=k==='fridge'?1:Math.min(6,Math.max(1,Math.round(a.w/62)))
     for(let j=0;j<n;j++){
      patch((j+.04)/n,.876,.92/n,.095,light,1)
      patch((j+.345)/n,.952,.31/n,.044,inkColor,1)
     }
    }
    if(k==='shelf')for(let j=0;j<6;j++)patch(.056+.15*j,.77,.13,.18,[ivory,'#a3573d','#4c7067'][j%3],.6)
    if(k==='tv'){patch(.338,.264,.324,.482,dark,4);patch(.098,.379,.804,.105,'#172a33',2);patch(.106,.462,.788,.023,metallic,1)}
    break
   case 'chair':
    oval(.53,.56,.98,.97,'#263b4034')
    cushion(.045,.07,.91,.89,tone,Math.min(w,d)*.38)
    cushion(.016,0,.968,.22,dark,4)
    patch(.083,.047,.834,.051,wood,1)
    break
   case 'pad':
    cushion(.021,.022,.958,.956,tone)
    patch(.073,.073,.854,.854,'none',radius,'stroke="'+light+'" stroke-dasharray="2 1"')
    break
   case 'sink':case 'shower':case 'tub':
    cushion(.012,.02,.976,.957,ivory,3)
    cushion(.076,.165,.848,.731,metallic,6)
    patch(.106,.212,.788,.645,'#d9e7ea',5)
    oval(.5,.63,.064,.091,inkColor)
    if(k!=='shower'){patch(.466,.021,.068,.39,inkColor,2);patch(.483,.02,.032,.36,'#c2d6d9',1)}
    break
   case 'wc':
    cushion(.05,.01,.9,.204,tone)
    oval(.5,.593,.992,.796,ivory,'stroke="'+dark+'"')
    oval(.5,.593,.696,.6,'#bccdcb');oval(.5,.612,.58,.48,'#ecf6f7')
    break
   case 'washer':
    cushion(.022,.025,.956,.941,tone)
    patch(.041,.81,.918,.15,ivory,1);patch(.54,.858,.32,.067,inkColor,1);oval(.228,.882,.104,.104,metallic)
    break
   case 'hob':
    patch(.01,.012,.98,.974,'#192a30')
    for(const x of [.273,.72])for(const y of [.274,.72]){
     const size=Math.min(w,d)*(Math.abs(x-y)<.01?.342:.29)
     oval(x,y,size/w,size/d,'#33444b','stroke="#b1bab9" stroke-width="1"')
     oval(x,y,size*.68/w,size*.68/d,'#1c3037')
    }
    for(let i=0;i<4;i++)oval(.34+.11*i,.94,.045,.045,ivory)
    break
   case 'rug':
    if(a.k===bodensee){
     const hem=Math.min(d*.025,2.4*px),edge=Math.min(w*.012,1.05*px)
     out+=rectSvg(0,0,w,d,swatch(tone,.92),.55)
     for(const fill of [tone,'url(#woolLoop)'])out+=rectSvg(edge,hem,w-2*edge,d-2*hem,fill)
     for(const y of [hem*.78,d-hem*.78])out+=rectSvg(edge,y-.18,w-2*edge,.36,dark)
     break
    }
    patch(.015,.02,.97,.96,ivory,0);patch(.034,.046,.932,.908,tone,1)
    break
   case 'lamp':
    oval(.5,.5,1,1,dark);oval(.5,.5,.92,.92,light);oval(.5,.5,.54,.54,ivory)
    break
   case 'plant':
    oval(.5,.5,.72,.72,wood)
    for(let i=0;i<11;i++){
     out+='<g transform="rotate('+(i*137.5)+' '+w/2+' '+d/2+')">'
     oval(.5,.257+i*.012,.26,.51-i*.021,[light,tone,dark][i%3]);out+='</g>'
    }
    break
  }
 }
 if(a.gym!==undefined){
  const short=['Rack','Bank','Echo','Zwift','RowErg','14 KB','Ablage','Hop-Sport','Lüfter','5 KB'][a.gym]
  const g=a.gym,ink='#142128',metal='#c3ced1',gold='#e9ae42'
  out=rectSvg(0,0,w,d,'#30505a12',4,'stroke="#43595c66" stroke-dasharray="3 2"')
  if(g===0){
   for(const x of [.02,.92])patch(x,0,.06,1,ink)
   for(const y of [.05,.88])patch(.06,y,.88,.04,metal)
   patch((1-220/a.w)/2,.29,220/a.w,.04,gold)
   for(const x of [-.5,.5])patch(.5+(x*182-19)/a.w,.28,38/a.w,.06,metal)
  }else if(g===1){
   patch(.08,.07,.84,.05,metal);patch(.23,.89,.54,.05,metal)
   patch(.26,0,.48,.67,ink);patch(.29,.69,.42,.3,ink)
  }else if(g===2||g===3){
   const bike=g===2?ink:'#f7f6ec'
   for(const y of [.1,.91])patch(.05,y,.9,.05,ink)
   patch(.36,g===2?.01:.74,.28,g===2?.46:.26,ink,10)
   patch(.44,.12,.12,.83,bike);patch(.14,.28,.72,.045,ink)
   for(const x of [.1,.8])patch(x,.22,.1,.18,ink)
   patch(.31,.71,.38,.16,ink,8);patch(.44,.69,.12,.06,g===2?metal:'#f06524')
  }else if(g===4){
   patch(.01,.06,.98,.05,ink);patch(.32,0,.36,a.assembled?.21:.55,ink,7)
   patch(.43,.17,.14,.8,metal);patch(.2,.93,.6,.05,ink)
   patch(.26,a.assembled?.45:.74,.48,.12,ink)
   patch(.14,a.assembled?.26:.64,.72,.035,ink)
  }else if(g===5||g===9){
   const cols=g===5?7:(a.w<100||erg()?.assembled?3:5),count=g===5?14:5,rows=Math.ceil(count/cols)
   const r=.43*Math.min(w/cols,d/rows)
   for(let j=0;j<count;j++){
    const row=Math.floor(j/cols),num=Math.min(cols,count-row*cols)
    const x=w*(.5+(j%cols-(num-1)/2)/cols),y=d*(row+.5)/rows
    out+=rectSvg(x-r,y-r,2*r,2*r,g===5&&j<3?[metal,'#457bc1','#c3403b'][j]:ink,r)+rectSvg(x-r*.85,y-1,r*1.7,2,metal,1)
   }
  }else if(g===6){
   patch(.04,.04,.92,.92,metal)
   for(let j=0;j<7;j++)patch(.06+j*.13,.14,.11,.72,ink)
  }else if(g===7){
   for(const x of [.18,.77])patch(x,0,.05,1,ink)
   patch(0,.39,1,.08,ink);patch(.32,.33,.36,.15,'#cb3342');patch(.23,.64,.54,.29,ink)
  }else if(g===8){
   patch(.04,.12,.92,.68,tone,9);patch(0,.79,1,.12,tone)
   for(let j=1;j<10;j++)patch(j*.09+.04,.18,.018,.55,'#455156')
  }
  const label=Math.min(w,short.length*6+8),labelX=g===0?w*.14:w/2,labelY=g===7?d*.76:d/2
  out+=rectSvg(labelX-label/2,labelY-7,label,14,'#142229ea',5)
  out+='<text x="'+labelX+'" y="'+(labelY+3)+'" font-size="'+Math.min(11,w/short.length*1.6)+'" font-weight="600" text-anchor="middle" fill="white">'+short+'</text>'
 }
 if(i===selected&&k==='trayTable'){
  const p=trayOffset(a)
  oval(.5+p.x,.5+p.z,1.08,1.08,'none','stroke="#007c62" stroke-width="2" vector-effect="non-scaling-stroke"')
 }else if(i===selected)out+=rectSvg(-3,-3,w+6,d+6,'none',5,'stroke="#007c62" stroke-width="3" vector-effect="non-scaling-stroke"')

 return '<g data-i="'+i+'" transform="'+symbolTransform(a)+'"><title>'+safe(a.name)+'</title>'+out+'</g>'
}
function legendSvg(){
 let html='<g text-anchor="middle" pointer-events="none" fill="#233f41" stroke="#fffcf2" stroke-linejoin="round" stroke-width="3.6" paint-order="stroke">'
 zones.forEach((r,i)=>{
  if(zone>=0&&zone!==i)return
  if(gymFocus(i)&&items.some(a=>a.gym!==undefined&&!a.off&&whichRoom(a)===i))return
  const [x,y]=r.label
  if(r.outdoor){
   html+=rectSvg(x-99,y-26,198,58,'#fff8e9df',9,'stroke="none"')
   html+='<text x="'+x+'" y="'+(y-3)+'" font-size="20" font-weight="650">'+safe(r.name)+'<tspan x="'+x+'" dy="22" font-size="16" font-weight="500">Deck · '+safe(r.area)+' m²</tspan></text>'
   return
  }
  const long=r.name.length>=11&&r.parts[0][2]<370
  const size=long?14:18
  if(r.finish==='slate')html+='<g fill="#fffdf7" stroke="#29282a">'
  html+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="650">'+safe(r.name)+'<tspan x="'+x+'" dy="18" font-weight="550" font-size="14">'+safe(r.area)+' m²</tspan></text>'
  if(r.finish==='slate')html+='</g>'
 })
 return html+'</g>'
}
