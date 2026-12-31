function furniture(out:Shape[],a:Furn,index:number,lift=0){
 const {w,d,h}=a
 const {b,feet,pillows,cabinet,color,dark,light,kind,wood,ink,chrome,white,linen,angle,C,S}=components(out,a,index)
 switch(kind){
  case 'patioTable':{
   for(const q of [-1,1]){
    for(const p of [-1,1]){
     b(q*.434,.462,p*.412,.037,.91,.068,ink)
     b(q*.434,.016,p*.412,.041,.032,.075,0x1d282c)
    }
    b(q*.434,.898,0,.042,.084,.922,ink)
    b(0,.898,q*.413,.966,.083,.061,ink)
   }
   for(let j=0;j<8;j++)b(0,.969,(j-3.5)/8,1,.062,.117,j%2?color:tint(color,.94),'oak')
   break
  }
  case 'patioChair':{
   for(const q of [-1,1]){
    for(const p of [-1,1])b(q*.419,.326,p*.379,.058,.64,.059,ink)
    b(q*.419,.641,0,.075,.037,.85,wood,'oak')
    b(q*.419,.739,-.419,.06,.52,.06,ink,undefined,-.1)
    b(q*.419,.45,0,.048,.045,.85,ink)
   }
   b(0,.486,0,.8,.087,.838,color,'fabric')
   b(0,.763,-.401,.8,.452,.077,color,'fabric',-1,-.1)
   for(let j=0;j<4;j++)b(0,.617+j*.103,-.336-j*.016,.78,.014,.025,dark)
   b(0,.976,-.451,.89,.036,.048,ink)
   break
  }
  case 'bed':{
   feet(.13)
   b(0,.29,0,.99,.34,.985,dark,'fabric')
   b(0,.56,-.464,1,.88,.072,color,'fabric')
   const count=w>125?2:1
   for(let i=0;i<count;i++)b(((i+.5)/count-.5)*.95,.72,-.425,.936/count,.52,.06,light,'fabric')
   b(0,.515,.03,.96,.24,.91,linen,'fabric')
   b(0,.652,.15,.995,.135,.69,color,'fabric')
   b(0,.72,-.148,.987,.061,.092,light,'fabric')
   b(0,.726,.365,.997,.038,.153,dark,'fabric')
   for(const z of [.302,.428])b(0,.748,z,.995,.008,.009,linen,'fabric')
   pillows(.702,-.29,.91,count)
   break
  }
  case 'portable':tableLight(out,a,index,lift,color);break
  case 'print':moodsPrint(out,a,index,color);break
  case 'besta':{
   const front=0xf9f9f6,cap=2.2/40.2,top=1-cap/2
   // White shell with natural oak top, inset plinth, cable slot and three flush fronts.
   b(0,.057,0,.957,.114,.83,tint(front,.79))
   b(0,.4975,-.024,.968,.895,.952,front,'enamel')
   b(0,.51,.453,.995,.86,.012,0x625e55)
   b(0,top,.047,1,cap,.906,color,'oak')
   for(const sign of [-1,1]){
    b(sign*.272,top,-.453,.456,cap,.094,color,'oak')
    b(sign*.492,.4975,-.024,.016,.895,.952,front,'enamel')
   }
   b(0,.948,-.453,.088,.005,.094,0x665c52)
   for(const side of [-1,0,1]){
    b(side/3,.494,.477,.331,.893,.046,front,'enamel')
    for(const end of [-1,1])b(side/3+end*.141,.023,0,.03,.046,.68,0x4b4945)
   }
   break
  }
  case 'kitchen':photoKitchen(out,a,index);break
  case 'melvaStool':{
   // Same curved upholstered section as the Melva seat, on four inset black glides.
   b(0,24.5/45,0,1,41/45,1,color,'weave',11)
   b(0,3.8/45,0,108/116,1.2/45,64/72,0x423e37)
   for(const x of [-52,52])for(const z of [-30,30]){
    b(x/116,2.15/45,z/72,5/116,3.7/45,5/72,0x292724,undefined,6)
    b(x/116,.15/45,z/72,4.5/116,.3/45,4.5/72,0x49443e,undefined,6)
   }
   break
  }
  case 'melva':melvaSofa(out,a,index,lift,color);break
  case 'sofa':{
   feet(.13)
   b(0,.25,0,.982,.29,.97,dark,'fabric')
   b(0,.63,-.43,.985,.68,.14,color,'fabric')
   const n=Math.max(1,Math.min(6,Math.round(w/76))),seat=.79/n
   for(let i=0;i<n;i++){
    const u=seat*(i+.5-n/2)
    b(u,.442,.118,seat*.98,.207,.748,color,'fabric')
    b(u,.51,.49,seat*.95,.014,.013,light)
    b(u,.75,-.263,seat*.975,.484,.19,light,'fabric',-1,-.12)
    b(u,.74,-.16,.038,.035,.02,dark,undefined,3)
   }
   for(const q of [-1,1]){
    b(q*.448,.46,.02,.104,.434,.96,color,'fabric')
    b(q*.448,.673,.02,.103,.038,.932,light,'fabric')
    if(n>1)b(q*.298,.717,.012,.16,.34,.185,q<0?0xd99e72:linen,'fabric',-1,-.25,q*.16)
   }
   break
  }
  case 'pad':
   feet(.14)
   b(0,.46,0,.96,.65,.95,dark,'fabric')
   b(0,.854,0,1,.292,1,color,'fabric')
   for(const q of [-1,1])b(q*.46,.997,0,.008,.006,.93,light)
   break
  case 'ande':{
   // Centimetres from the rear edge. The post defines the back of the
   // envelope. Edge bevels, pads, thicknesses and coating tone are estimates.
   const post=1.25,centre=20.8
   function disc(z:number,lo:number,hi:number,diam:number,tone:number){
    const v=(z/40.8-.5)*d
    out.push(shape(index,a.x-px*v*S,a.z+px*v*C,lift+(lo+hi)*h/114,
     diam*w/40,diam*d/40.8,(hi-lo)*h/57,tone,-angle,10,'enamel'))
   }
   disc(centre,0,.09,38.8,tint(color,.59))
   disc(centre,.09,.51,40,tint(color,.91))
   disc(centre,.51,.56,39.9,color)
   disc(post,.1,56.9,2.5,color)
   disc(post,.56,.67,2.5,tint(color,.85))
   disc(post,54.32,54.58,2.5,tint(color,.86))
   disc(centre,54.58,54.95,40,tint(color,.9))
   disc(centre,54.95,55,39.9,color)
   disc(post,56.9,56.95,2.5,tint(color,.74))
   disc(post,56.95,57,2.44,tint(color,1.05))
   break
  }
  case 'trayTable':homaryTable(out,a,index,lift);break
  case 'table':
   feet(.93)
   for(const q of [-1,1]){
    b(0,.876,q*.39,.84,.115,.04,dark,'oak')
    b(q*.415,.876,0,.027,.115,.78,dark,'oak')
   }
   b(0,.945,0,.99,.058,.99,dark,'oak')
   b(0,.975,0,1,.05,1,color,'oak')
   break
  case 'chair':
   if(models[a.k].id==='buerostuhl'){
    b(0,.247,0,.096,.49,.096,chrome,undefined,2)
    for(let j=0;j<5;j++){
     const a=j*2*Math.PI/5
     b(.33*Math.cos(a),.047,.33*Math.sin(a),.115,.092,.115,ink,undefined,3)
     b(.16*Math.cos(a),.094,.16*Math.sin(a),.36,.039,.045,ink)
     out[out.length-1].angle-=a
    }
   }else feet(.46,.382)
   b(0,.47,0,.908,.095,.934,wood,'oak')
   b(0,.54,0,1,.105,1,color,'fabric')
   for(const q of [-1,1])b(q*.382,.73,-.404,.075,.476,.08,wood,'oak')
   b(0,.871,-.408,.985,.254,.156,dark,'fabric',-1,-.1)
   b(0,.87,-.33,.922,.227,.072,color,'fabric',-1,-.1)
   break
  case 'shelf':
   for(const q of [-1,1])b(q*.476,.5,0,.048,1,1,color,'oak')
   b(0,.5,-.473,.94,1,.054,dark,'oak')
   for(let i=0;i<=5;i++)b(0,.016+i*.193,0,.92,.032,1,light,'oak')
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const height=.108+(i*7+j)%5*.009
    b((j%2?-.38:.38)+(j%2?1:-1)*i*.078,.033+j*.193+height/2,.095,.074,height,.63,[0x617c79,linen,0xb56b51,0x375364][(j+i)%4])
   }
   break
  case 'tv':
   cabinet(1,3,1)
   b(0,1.02,0,.325,.04,.48,ink)
   b(0,1.12,-.05,.08,.23,.09,ink)
   b(0,1.17+w*.215/h,-.058,.79,w*.45/h,.085,ink)
   b(0,1.17+w*.215/h,-.012,.769,w*.427/h,.013,0x233541)
   break
  case 'cab':
   cabinet(1,Math.min(6,Math.max(1,Math.round(w/62))),models[a.k].drawers??1)
   break
  case 'fridge':
   b(0,.51,-.04,1,.98,.92,dark)
   for(const [y,height] of [[.186,.322],[.68,.64]]){
    b(0,y,.453,.992,height,.094,color)
    b(-.377,y,.52,.034,.176,.045,0x626e74)
   }
   break
  case 'washer':
   b(0,.5,0,1,1,.96,color)
   b(0,.883,.484,.96,.153,.032,white)
   b(.217,.883,.51,.31,.073,.028,ink)
   b(-.214,.883,.513,.138,.057,.138,chrome,undefined,1)
   if(models[a.k].id==='geschirrspueler')b(0,.736,.5,.75,.03,.06,ink)
   else for(const [size,z,c] of [[.746,.481,white],[.687,.516,ink],[.55,.523,chrome],[.49,.53,0x233541]])
    b(0,.442,z,size,.05*d/h,size*w/d,c,undefined,1)
   break
  case 'hob':
   cabinet(.96,1,1)
   b(0,.977,0,.985,.046,.99,ink)
   for(const q of [-1,1])for(const p of [-1,1]){
    const f=Math.min(w,d)*(q===p?.368:.291)
    b(q*.223,1,p*.22,f/w,.008,f/d,chrome,undefined,2)
    b(q*.223,1.004,p*.22,f*.91/w,.007,f*.91/d,0x233541,undefined,2)
   }
   b(0,.45,.504,.87,.51,.04,ink)
   b(0,.66,.54,.73,.027,.041,chrome)
   break
  case 'sink':case 'tub':case 'shower':{
   const shower=kind==='shower',tub=kind==='tub'
   if(!shower&&!tub)cabinet(.925,2,1)
   else b(0,.43,0,.983,.86,.98,color)
   b(0,.935,0,1,.13,1,white)
   b(0,1,.03,.865,.015,.74,0xa9bbc0)
   b(0,1.009,.03,.809,.01,.666,0xdce9ea)
   b(0,1.019,.129,4/w,.009,4/d,0x626e74,undefined,2)
   if(!shower){
    b(0,1+8/h,-.406,3/w,16/h,3/d,chrome,undefined,2)
    b(0,1+16/h,-.27,3/w,3/h,.31,chrome)
    b(0,1+15/h,-.123,3/w,3/h,3/d,chrome)
   }
   break
  }
  case 'wc':
   b(0,.36,-.012,.702,.718,.76,color,undefined,3)
   b(0,.71,.073,1,.44,.84,white,undefined,3)
   b(0,.935,.073,.956,.106,.8,white,undefined,2)
   b(0,.568,-.42,.911,.86,.16,color)
   break
  case 'plant':
   b(0,.14,0,.672,.28,.672,0xb87958,undefined,2)
   b(0,.28,0,.72,.066,.72,0xd29b78,undefined,2)
   b(0,.31,0,.612,.018,.612,0x4c392b,undefined,2)
   b(0,.565,0,.069,.51,.069,wood,undefined,2)
   for(let i=0;i<13;i++){
    const u=i*2.4,r=.28-i*.014
    b(r*Math.sin(u),.445+i*.037,r*Math.cos(u),.262,.316,.14,[dark,color,light][i%3],undefined,3,Math.cos(u)*.55,-Math.sin(u)*.55)
   }
   break
  case 'lamp':
   b(0,.017,0,.72,.034,.72,ink,undefined,2)
   b(0,.416,0,.064,.827,.064,chrome,undefined,2)
   b(0,.88,0,1,.231,1,color,'fabric',2)
   for(const y of [.765,.994])b(0,y,0,1,.012,1,dark,undefined,2)
   break
  case 'rug':
   if(a.k===bodensee){
    // Woven core, double-weft face, bound sides and narrow flat end weaves.
    const edge=Math.min(.012,1.05/w),hem=Math.min(.025,2.4/d)
    b(0,.27,0,1,.54,1,tint(color,.81))
    b(0,.76,0,1-edge*2,.48,1-hem*2,color,'wool')
    for(const q of [-1,1]){
     b(q*(.5-edge/2),.73,0,edge,.46,1,tint(color,.93),'fabric')
     b(0,.69,q*(.5-hem/2),1-2*edge,.36,hem,tint(color,.94),'fabric')
     b(0,.89,q*(.5-hem*.78),1-2*edge,.05,hem*.12,tint(color,.8))
     b(0,.89,q*(.5-hem*.27),1-2*edge,.05,hem*.18,light)
    }
    break
   }
   b(0,.38,0,1,.76,1,dark,'fabric')
   b(0,.795,0,.94,.14,.92,linen,'fabric')
   b(0,.93,0,.92,.14,.9,color,'fabric')
   break
  default:{
   const missing:never=kind
   throw new Error('Unbekanntes Möbelmodell '+missing)
  }
 }
}
