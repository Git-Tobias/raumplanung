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
 defs+=pattern('woolLoop',4,3,'<path d="M0 .6H4M0 2.2H4" stroke="#755536" stroke-opacity=".19" stroke-width=".55"/><path d="M0 1.4H4M1 2.8H3" stroke="#fff" stroke-opacity=".55" stroke-dasharray="1.25 .75" stroke-width=".7"/>')
 if(interior){
  const w=boardWidth*px,h=boardLength*px
  let oak=''
  for(let i=0;i<boardStarts.length;i++){
   const x=i*w,start=boardStarts[i]*px
   for(let j=-1;j<2;j++){
    const y=start+j*h
    oak+=rectSvg(x,y,w,h,swatch('#bf906a',1+(boardTones[i]+(j===0?-3:3))/150),0,'stroke="#906643" stroke-width=".48"')
    for(let k=1;k<=4;k++){
     const a=x+w*k/5,b=y+7+((i*13+k*27)%57)
     oak+='<path d="M'+a+' '+b+' q'+(k%2?1:-1)+' 17 0 42 t0 32" stroke="#67442729" stroke-width=".44" fill="none"/>'
    }
    if(((i+(j===0?0:16))*7%13)>=7)oak+='<ellipse cx="'+(x+6)+'" cy="'+(y+76)+'" rx="1.25" ry="3" fill="#55382b48"/>'
   }
  }
  const aligned=(id,b,d,body)=>pattern(id,b,d,body).replace('<pattern ','<pattern patternTransform="translate('+leftEdge+' '+topEdge+')" ')
  defs+=aligned('boards',w*boardStarts.length,h*2,oak)
  const n=stoneSize*px
  let tiles=''
  for(let i=0;i<4;i++)tiles+=rectSvg(i%2*n,Math.floor(i/2)*n,n,n,['#2d2c2e','#282729','#29292b','#2d2d2e'][i],0,'stroke="#555456" stroke-width=".8"')
  defs+=aligned('slate',2*n,2*n,tiles)
 }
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
function fittingsSvg(layout){
 const [x,z,w,d]=layout.beam
 let svg='<g data-fixture="steel">'+rectSvg(x,z,w,d,'#29292915',0,'stroke="#35312e" stroke-dasharray="6 4" stroke-width="1"')+rectSvg(x-3,z,5,d,'#242322')+'</g>'
 for(const [a,b,l,t] of layout.radiators){
  const hor=l>t,len=Math.max(l,t),depth=Math.min(l,t)
  svg+='<g data-fixture="radiator" transform="translate('+a+' '+b+') '+(hor?'':'translate('+depth+' 0) rotate(90)')+'">'
  svg+=rectSvg(0,0,len,depth,'#d7d4cb',1,'stroke="#766f66" stroke-width=".7"')
  const count=Math.floor((len/px-10)/5.8)
  for(let i=0;i<count;i++)svg+=rectSvg(3+i*(len-8)/count,.4,(len-8)/count-.85,depth-.8,'#faf9f5',.7)
  svg+='</g>'
 }
 const [kx,kz,,kd]=layout.kitchenOpening
 svg+=rectSvg(kx-.5,kz,1.2,kd,'#ac9b82')+rectSvg(...layout.backPanel,'#adcac2')
 return svg
}
function windowsSvg([x,z,w,d],profile){
 const width=Math.max(w,d),depth=Math.min(w,d),n=profile?.panes??Math.max(1,Math.round(width/px/111))
 let s='<g transform="translate('+(x+w/2)+' '+(z+d/2)+') rotate('+(w>d?0:90)+')">'
 s+=rectSvg(-width/2,-depth/2-3,width,depth+6,'#eff5ee',.8,'stroke="#697d79" stroke-width=".85"')
 s+=rectSvg(-width/2,-depth/2,width,depth,'url(#glazing)',0,'stroke="#437883" stroke-width="1"')
 s+=rectSvg(-width/2,-.48,width,.96,'#ffffff')
 for(let j=0;j<=n;j++)s+=rectSvg(-width/2+j*width/n-1.8,-depth/2-3,3.6,depth+6,'#fbfff7',.5,'stroke="#456263" stroke-width=".8"')
 return s+'</g>'
}
function doorSvg([x,z,dx,dz,u,v]){
 const patio=!!interior&&!!outside&&inside(x+dx/2,z+20,outside.deck)
 const sweep=dx*v-dz*u>0?1:0,L=Math.hypot(u,v)
 const arc='M'+dx+' '+dz+' A'+L+' '+L+' 0 0 '+sweep+' '+u+' '+v
 return '<g transform="translate('+x+' '+z+')"><path d="M0 0 L'+dx+' '+dz+'" stroke="#b89971" stroke-width="1.8"/>'+
  '<path d="'+arc+'" fill="none" stroke="#516c69" stroke-dasharray="3 2" stroke-width="1.4"/>'+
  '<g transform="rotate('+(Math.atan2(v,u)*180/pi)+')">'+rectSvg(0,-2.25,L,4.5,patio?'#f7f8f6':'#d7ad79',1,'stroke="#614b34" stroke-width="1"')+
  rectSvg(3,-1.7,L-6,1,patio?'#84aab4':'#ffdea6')+rectSvg(L-10,-5,2.4,10,'#866230',1)+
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
  const material=zone.finish==='living'?(finish===0&&interior?'boards':finish<2?'planks':''):zone.finish
  html+='<g data-zone="'+i+'">'+zone.parts.map(p=>{
   const kind=material==='boards'&&sharedGymSill(p)?'planks':material
   return rectSvg(...p,base)+(kind?rectSvg(...p,'url(#'+kind+')'):'')
  }).join('')+'</g>'
 })
 html+='<g pointer-events="none">'
 for(const [x,y,w,d] of walls)html+=rectSvg(x-1,y-.5,w+5,d+5,'#132f3018',2)
 for(const [x,y,w,d] of walls)html+=rectSvg(x-1,y-1,w+2,d+2,'#edeadd',.5,'stroke="#53605e" stroke-width=".6"')
 for(const p of walls)html+=rectSvg(...p,'#263f41')
 if(interior)html+=fittingsSvg(interior)
 for(const [i,p] of windows2.entries())html+=windowsSvg(p,interior?.glazing[i])
 for(const p of doors)html+=doorSvg(p)
 for(const shower of showers)html+=showerSvg(shower)
 html+='</g>'
 architectureLayers.set(finish,html)
 return html
}
