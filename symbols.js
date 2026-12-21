// SVG uses the same local axes as the models. All textures are self-contained.
function rectSvg(x,z,w,d,color,rx=0,more=''){return '<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+d+'" rx="'+rx+'" fill="'+color+'" '+more+'/>'}
function swatch(c,factor){return '#'+tint(parseInt(c.slice(1),16),factor).toString(16).padStart(6,'0')}
function floorPatterns(){
 const step=21*px,len=137*px
 const pattern=(name,w,h,body)=>'<pattern id="'+name+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+body+'</pattern>'
 let plank=''
 for(let i=0;i<3;i++){
  const y=step*i
  plank+=rectSvg(0,y,len,step,['#ffffff1d','#64422108','#ffffff08'][i])
  plank+=rectSvg(0,y,len,.62,'#422a1428')+rectSvg(len*(i+.33)/3,y,.63,step,'#422a1428')
  for(let j=0;j<3;j++)plank+=rectSvg(6+j*23,y+3+j*5,34-j*6,.46,'#9060341b')
 }
 let defs=pattern('planks',len,step*3,plank)
 for(const [id,size,fill] of [['gym',50,'#748282'],['tile',37.5,'#c4d8d9']]){
  const n=size*px
  let body=rectSvg(0,0,n,n,id==='tile'?'#f8fffb':'#293b40')+rectSvg(.6,.6,n-1.2,n-1.2,fill,1)
  if(id==='gym')for(let i=1;i<=21;i++)body+=rectSvg(1+((i*17)%37),1+((i*i*3)%37),1,.8,'#ffffff2b')
  defs+=pattern(id,n,n,body)
 }
 defs+='<linearGradient id="softLight" x2="0.22" y2="1"><stop stop-color="#fff" stop-opacity=".36"/><stop offset=".48" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#182629" stop-opacity=".12"/></linearGradient>'
 defs+='<linearGradient id="glazing" x2="1" y2="1"><stop stop-color="#8ec2d1"/><stop offset=".43" stop-color="#e5fbfe"/><stop offset="1" stop-color="#73aeba"/></linearGradient>'
 return '<defs>'+defs+'</defs>'
}
function windowsSvg([x,z,w,d]){
 const width=Math.max(w,d),depth=Math.min(w,d),n=Math.max(1,Math.round(width/px/111))
 let s='<g transform="translate('+(x+w/2)+' '+(z+d/2)+') rotate('+(w>d?0:90)+')">'
 s+=rectSvg(-width/2,-depth/2-3,width,depth+6,'#eff5ee',.8,'stroke="#697d79" stroke-width=".85"')
 s+=rectSvg(-width/2,-depth/2,width,depth,'url(#glazing)',0,'stroke="#437883" stroke-width="1"')
 s+=rectSvg(-width/2,-.48,width,.96,'#ffffff')
 for(let j=0;j<=n;j++)s+=rectSvg(-width/2+j*width/n-1.8,-depth/2-3,3.6,depth+6,'#fbfff7',.5,'stroke="#456263" stroke-width=".8"')
 return s+'</g>'
}
function doorSvg([x,z,dx,dz,u,v]){
 const sweep=dx*v-dz*u>0?1:0,L=Math.hypot(u,v)
 const arc='M'+dx+' '+dz+' A'+L+' '+L+' 0 0 '+sweep+' '+u+' '+v
 return '<g transform="translate('+x+' '+z+')"><path d="M0 0 L'+dx+' '+dz+'" stroke="#b89971" stroke-width="1.8"/>'+
  '<path d="'+arc+'" fill="none" stroke="#516c69" stroke-dasharray="3 2" stroke-width="1.4"/>'+
  '<g transform="rotate('+(Math.atan2(v,u)*180/pi)+')">'+rectSvg(0,-2.25,L,4.5,'#d7ad79',1,'stroke="#614b34" stroke-width="1"')+
  rectSvg(3,-1.7,L-6,1,'#ffdea6')+rectSvg(L-10,-5,2.4,10,'#866230',1)+
  '<circle cx="0" cy="0" r="2.9" fill="#243f40"/></g></g>'
}
function showerSvg(s){
 const {x,z,depth,width,door,front,hinge,split,head,drain}=s
 const line='#426871',metal='#708991'
 const glass=(u,v,w,d)=>rectSvg(u,v,w,d,'#b5ebf1',.5,'stroke="'+line+'" stroke-width=".92"')
 let html='<g transform="translate('+x+' '+z+') scale('+px+')" data-fixture="shower">'+
  '<title>Bodengleiche Dusche · Glastür rechts, nach innen öffnend</title>'+
  rectSvg(0,0,depth,width,'#68bbc13a')
 // Drain and mixing valve, aligned with the walk-through geometry.
 html+=rectSvg(drain-3,width*.22,6,width*.56,'#465f64',1)
 html+=rectSvg(drain-2,width*.22+1,4,width*.56-2,'#d7e5e6',.55)
 for(let j=-5;j<=5;j++)html+=rectSvg(drain-.69,width/2+j*width*.56/12-2,1.38,4,metal,.4)
 html+=rectSvg(head-14.5,4.5,29,5,metal,1.4)+rectSvg(head-13,5,26,1,'#e3f2f2')
 html+=rectSvg(head-1.6,0,3.2,39,metal,1)+rectSvg(head-.8,0,.9,34,'#ebfbff')
 html+='<circle cx="'+head+'" cy="39" r="11.5" fill="#e1ecec" stroke="'+line+'" stroke-width="1.3"/>'
 for(let i=0;i<12;i++){
  const a=i*pi/6
  html+='<circle cx="'+(head+8*C(a))+'" cy="'+(39+8*S(a))+'" r=".88" fill="'+metal+'"/>'
 }
 // Solid glass panel on the left. The closed leaf is a thin line, the
 // inward opening and pull occupy the right side when seen from the hall.
 html+=glass(front-1.5,0,3,split)
 for(const i of [.16,.84])html+=rectSvg(front-2,split*i-2,4,4,line,.6)
 html+=rectSvg(front-.58,split,1.16,door,'#619aa3')
 html+='<path d="M'+front+' '+split+' a'+door+' '+door+' 0 0 1 '+door+' '+door+'" fill="none" stroke="'+line+'" stroke-width="1.2" stroke-dasharray="3.6 2.4"/>'
 html+=glass(front,hinge-1.4,door,2.8)+rectSvg(front-1.6,hinge-2,4,width-hinge+2,line,.7)
 html+=rectSvg(front+door-8.3,hinge-4.1,2.6,8.2,line,1)
 return html+'</g>'
}

function terraceSvg(t){
 // Fixed-size tiles are reused by the SVG renderer at any zoom.
 let chip=''
 for(let i=0;i<78;i++){
  const x=(i*35.7)%54,y=(i*i*4.3+i*8.6)%54
  const shade=['#bec1bb','#919a99','#e7e4dc','#aab0ad','#d5d6cd'][i%5]
  chip+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(1+i%3*.55)+'" ry="'+(.75+i%2*.66)+'" fill="'+shade+'" transform="rotate('+(i*43)+' '+x+' '+y+')"/>'
 }
 let html='<defs><pattern id="stoneBed" patternUnits="userSpaceOnUse" width="54" height="54">'+rectSvg(0,0,54,54,'#caccc7')+chip+'</pattern></defs>'
 for(const r of t.gravel)html+=rectSvg(...r,'url(#stoneBed)')
 const [cx,cz,cw,cd]=t.corner
 html+='<polygon points="'+[[cx,cz],[cx+cw,cz],[cx+cw,cz+cd]].join(' ')+'" fill="url(#stoneBed)"/>'
 for(const [x,z,w,d] of t.deck){
  html+=rectSvg(x,z,w,d,'#866149')
  const rows=Math.max(1,Math.round(d/px/t.board)),step=d/rows,len=330*px
  for(let i=0;i<rows;i++){
   const Y=z+i*step
   const c=['#c79570','#d1a283','#c59473','#d2a27c','#c89c78'][i%5]
   html+=rectSvg(x,Y+.4,w,step-.8,c)
   html+=rectSvg(x,Y+.4,w,.7,'#fff5dc70')
   for(let p=x-(i%3)*len/3;p<x+w-.1;p+=len){
    const l=Math.max(p,x),r=Math.min(p+len,x+w)
    if(r-l<=1)continue
    html+=rectSvg(l,Y,.84,step,'#966f55')
    html+=rectSvg(l+(r-l)*.12,Y+step*.55,(r-l)*.61,.64,'#80492332')
    for(const a of [l+2.7,r-2.7])html+='<circle cx="'+a+'" cy="'+(Y+step/2)+'" r=".78" fill="#70513e"/>'
   }
  }
 }
 for(const [line,width,stroke] of [[t.edge,8,'#465457'],[t.edge,4,'#a4aca8'],[t.rail,6,'#293b3e'],[t.rail,2.4,'#708080']]){
  html+='<polyline points="'+line.join(' ')+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="none" stroke-linejoin="round"/>'
 }
 for(let i=1;i<t.rail.length;i++){
  const [x,z]=t.rail[i-1],[u,v]=t.rail[i],n=Math.ceil(Math.hypot(u-x,v-z)/px/119)
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n
   html+=rectSvg(a-4,b-4,8,8,'#284043',1)+rectSvg(a-2,b-2,4,4,'#a3afae',.6)
  }
 }
 for(const [x,z,size] of t.plants){
  const r=size*px/2
  html+='<g transform="translate('+x+' '+z+')"><ellipse cx="-5" cy="5" rx="'+r*1.14+'" ry="'+r+'" fill="#24362944"/>'
  for(let i=0;i<14;i++){
   const L=r*(i<7?1:.68)
   html+='<g transform="rotate('+(i*137.5)+')"><ellipse cy="'+(-L*.51)+'" rx="'+L*.37+'" ry="'+L*.62+'" fill="'+['#355848','#648155','#476949','#88a366'][i%4]+'" stroke="#2b483c85" stroke-width=".8"/><path d="M0 0 V-'+L*.91+'" stroke="#d3da917d" stroke-width=".8"/></g>'
  }
  html+='</g>'
 }
 return html
}
function orientationSvg(){
 if(!outside||zone!==-1)return ''
 const r=northDegrees($('north').selectedIndex)
 const [mid,y]=outside.northMark,m=px*100
 return '<g pointer-events="none" transform="translate('+mid+' '+y+')" text-anchor="middle" fill="#254647">'+
  '<circle r="33" fill="#fff" stroke="#9cb1a9" stroke-width="1.5"/>'+
  '<g transform="rotate('+r+')"><path d="M0 -29 L-9 16 L0 10 L9 16 Z" fill="#124b45"/><path d="M0 -29 L0 10 L9 16 Z" fill="#6ba699"/></g>'+
  '<text x="'+(48*Math.sin(r*pi/180))+'" y="'+(6-48*Math.cos(r*pi/180))+'" font-size="21" font-weight="700">N</text>'+
  rectSvg(-m/2,69,m,6,'#fff',0,'stroke="#24443f" stroke-width="1.5"')+rectSvg(-m/2,69,m/2,6,'#24443f')+
  '<text y="99" font-size="18" font-weight="600">1 m</text></g>'
}

const architectureLayers=new Map()
function structureSvg(finish){
 if(architectureLayers.has(finish))return architectureLayers.get(finish)
 let html=floorPatterns()
 zones.forEach((zone,i)=>{
  if(zone.outdoor){
   html+='<g data-zone="'+i+'">'+terraceSvg(zone.outdoor)+'</g>'
   return
  }
  const base=['#efdab9','#bd9075','#d8dad7'][finish]||zone.color
  const material=zone.finish==='living'?(finish<2?'planks':''):zone.finish
  html+='<g data-zone="'+i+'">'+zone.parts.map(p=>rectSvg(...p,base)+(material?rectSvg(...p,'url(#'+material+')'):'')).join('')+'</g>'
 })
 html+='<g pointer-events="none">'
 for(const [x,y,w,d] of walls)html+=rectSvg(x-1,y-.5,w+5,d+5,'#132f3018',2)
 for(const [x,y,w,d] of walls)html+=rectSvg(x-1,y-1,w+2,d+2,'#edeadd',.5,'stroke="#53605e" stroke-width=".6"')
 for(const p of walls)html+=rectSvg(...p,'#263f41')
 for(const p of windows2)html+=windowsSvg(p)
 for(const p of doors)html+=doorSvg(p)
 for(const shower of showers)html+=showerSvg(shower)
 html+='</g>'
 architectureLayers.set(finish,html)
 return html
}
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
  const round=['plant','lamp','wc','chair','patioChair'].includes(k)
  if(!round){
   out+=rectSvg(1.6,2.2,w+1,d+1,'#192e3433',radius)
   cushion(0,0,1,1,dark,k==='table'?3:radius)
  }else patch(0,0,1,1,'transparent')
  switch(k){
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
 if(i===selected)out+=rectSvg(-3,-3,w+6,d+6,'none',5,'stroke="#007c62" stroke-width="3" vector-effect="non-scaling-stroke"')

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
  html+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="650">'+safe(r.name)+'<tspan x="'+x+'" dy="18" font-weight="550" font-size="14">'+safe(r.area)+' m²</tspan></text>'
 })
 return html+'</g>'
}
