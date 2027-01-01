// Nominal dimensions in metres. Origin at centre, positive Y down the screen.
type CourtPoint = [number,number]
type CourtMark = {sport:number,name:string,points:CourtPoint[],dash:string}
const courtSports = [
 ['Handball','#bf4115',40,20],['Basketball','#253246',28,15],
 ['Volleyball','#155acc',18,9],['Badminton','#007451',13.4,6.1],
 ['Futsal','#862bbc',40,20],['Hallenhockey','#b22161',40,20],
 ['Hallenfußball','#785214',40,20]
] as const

function courtLines(sport:number){
 const [, ,length,width]=courtSports[sport], l=length/2,w=width/2
 const marks:CourtMark[]=[]
 function add(name:string,points:CourtPoint[],dash=''){marks.push({sport,name,points,dash})}
 function line(name:string,x:number,y:number,X:number,Y:number,dash=''){add(name,[[x,y],[X,Y]],dash)}
 function arc(name:string,x:number,y:number,r:number,start=0,end=2*Math.PI,sign=1,dash=''){
  const n=Math.ceil((end-start)*100)
  add(name,Array.from({length:n+1},(_,i)=>{
   const a=start+(end-start)*i/n
   return [sign*(x+r*Math.cos(a)),y+r*Math.sin(a)]
  }),dash)
 }
 const goal=[0,4,5,6].includes(sport)
 if(sport!==3)line('Mittellinie',0,-w,0,w)
 if(sport===0)arc('Anwurfzone · Ø 4 m',0,0,2)
 if(sport===1)arc('Mittelkreis · Ø 3,60 m',0,0,1.8)
 if(sport===4)arc('Mittelkreis · Ø 6 m',0,0,3)
 if(sport===3)line('Netz',0,-w,0,w,'.12 .12')
 for(const s of [-1,1]){
  const side=s<0?'links':'rechts',edge=s<0?'oben':'unten'
  line((goal?'Torlinie ':'Grundlinie ')+side,s*l,-w,s*l,w)
  line('Seitenlinie '+edge,-l,s*w,l,s*w)
  function cross(name:string,d:number,half:number,dash=''){
   line(name+' '+side,s*(l-d),-half,s*(l-d),half,dash)
  }
  function area(name:string,r:number,post:number,dash=''){
   cross(name,r,post,dash)
   for(const t of [-1,1]){
    const a=Math.asin(Math.min(1,(w-post)/r))
    arc(name+' · Bogen '+side,l,t*post,r,t===1?Math.PI-a:Math.PI,t===1?Math.PI:Math.PI+a,s,dash)
   }
  }
  if(sport===0||sport===6){
   area('Torraum · 6 m',6,1.5)
   cross('7 m',7,.5)
   if(sport===0){
    cross('Torwartgrenze · 4 m',4,.075)
    area('Freiwurf · 9 m',9,1.5,'.15 .15')
    line('Wechselmarke '+side,4.5*s,-10.15,4.5*s,-9.85)
   }
  }else if(sport===1){
   const basket=l-1.575, angle=Math.asin(6.6/6.75)
   cross('Freiwurf · 5,80 m',5.8,1.8)
   arc('Freiwurfhalbkreis '+side,l-5.8,0,1.8,Math.PI/2,1.5*Math.PI,s)
   arc('Dreierbogen · 6,75 m '+side,basket,0,6.75,Math.PI-angle,Math.PI+angle,s)
   arc('No-Charge-Halbkreis '+side,basket,0,1.3,Math.PI/2,1.5*Math.PI,s)
   add('Korbmitte '+side,[[s*basket,0]])
   for(const t of [-1,1]){
    line('Zone '+side,s*l,t*2.45,s*(l-5.8),t*2.45)
    line('Zonenabschluss '+side,s*(l-5.8),t*1.8,s*(l-5.8),t*2.45)
    line('Dreierlinie '+side,s*l,t*6.6,s*(basket-6.75*Math.cos(angle)),t*6.6)
   }
  }else if(sport===2)cross('Angriffslinie',6,w)
  else if(sport===3){
   line('Einzel '+edge,-l,s*2.59,l,s*2.59)
   cross('Aufschlag vorne',l-1.98,w)
   cross('Doppelaufschlag hinten',.76,w)
   line('Mitteltrennlinie '+side,s*1.98,0,s*l,0)
  }else if(sport===4){
   area('Strafraum · 6 m',6,1.58)
   for(const d of [6,10])add(d+'-m-Marke '+side,[[s*(l-d),0]])
   for(const t of [-1,1])arc('Eckbogen '+side,l,t*w,.25,t===1?Math.PI:Math.PI/2,t===1?1.5*Math.PI:Math.PI,s)
  }else{
   area('Schusskreis · 9 m',9,1.5)
   add('7-m-Punkt '+side,[[s*(l-7),0]])
  }
 }
 return marks
}

function courtNearest([x,y]:CourtPoint,mark:CourtMark):CourtPoint{
 const p=mark.points
 let best=p[0],distance=Infinity
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],dx=p[i][0]-a,dy=p[i][1]-b
  const k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
  const X=a+k*dx,Y=b+k*dy,d=(X-x)**2+(Y-y)**2
  if(d<distance){best=[X,Y];distance=d}
 }
 return best
}

// For parallel lines use the middle of the shared span, regardless of tap positions.
function courtMeasure(a:CourtPoint,b:CourtPoint,A?:CourtMark,B?:CourtMark):[CourtPoint,CourtPoint]{
 if(A&&B&&A!==B&&A.points.length===2&&B.points.length===2){
  for(const i of [0,1]){
   const j=1-i
   if([A,B].every(m=>m.points[0][i]===m.points[1][i])){
    const lo=Math.max(...[A,B].map(m=>Math.min(...m.points.map(p=>p[j]))))
    const hi=Math.min(...[A,B].map(m=>Math.max(...m.points.map(p=>p[j]))))
    if(lo<=hi){a=[...a];b=[...b];a[j]=b[j]=(lo+hi)/2}
   }
  }
 }
 return [a,b]
}
