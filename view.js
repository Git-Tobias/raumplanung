// Three.js adapter. Resources are built only when the room graph changes.
function createView(T,RoundedBoxGeometry,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.02
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.02,100)
 scene.background=new T.Color(0xedf1ee)
 // Linear HDR sky with a broad studio window.
 const sky=new Float32Array(128*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<128;i++){
  const k=4*(128*j+i),light=.19+.53*j/64+5*Math.exp(-((i-34)**2/170+(j-40)**2/66))
  sky.set([light,light*1.03,light*1.08,1],k)
 }
 const env=new T.DataTexture(sky,128,64,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer),target=pm.fromEquirectangular(env)
 scene.environment=target.texture;pm.dispose();env.dispose()
 const sun=new T.DirectionalLight(0xffefd4,2.25)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 const reach=Math.hypot(sceneW,sceneD)/200+2
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.1,far:reach*4})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00018;sun.shadow.normalBias=.009
 scene.add(sun,sun.target,new T.HemisphereLight(0xfffaf3,0x899899,.65))
 const grain=new Uint8Array(128*128*4),shade=new Uint8Array(128*128*4)
 let seed=83
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const k=4*(128*j+i),n=185+((seed=seed*16807%2147483647)%70)
  grain.set([n,n,n,255],k)
  const a=Math.max(0,1-((i-64)/64)**4-((j-64)/64)**4)
  shade.set([255,255,255,Math.round(95*a*a)],k)
 }
 const texture=bytes=>{const t=new T.DataTexture(bytes,128,128);t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
 const rubber=texture(grain),shadow=texture(shade)
 const patch=new T.PlaneGeometry(1,1),soft=new T.MeshBasicMaterial({map:shadow,color:0x101612,transparent:true,depthWrite:false})
 const cache=new Map(),materials=new Map(),dummy=new T.Object3D()
 let contacts
 const maps=new Map(),paint=new T.Color()
 function finishMaterial(m,field){
  const edge=edgeField()
  if(!field.paint&&!maps.has('edge')){
   const t=new T.DataTexture(edge.bytes,edge.n,edge.n,T.RedFormat)
   t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
   maps.set('edge',t)
  }
  // Instance-space metres avoid stretching at notches or seams. Project
  // plaster onto each vertical face, and flooring into a single XZ plane.
  const scale='vec2('+100/field.width+', '+100/field.length+')'
  const uv=field.paint?'(abs(normal.y)>.5?p.xz:vec2(p.x+p.z,p.y))':'p.xz'
  m.customProgramCacheKey=()=>uv+scale
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 finishPoint;\n'+shader.vertexShader
   if(!field.paint)shader.uniforms.edgeShade={value:maps.get('edge')}
   shader.fragmentShader='varying vec3 finishPoint; uniform sampler2D edgeShade;\n'+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    ${field.paint?`
     float wallEdge=min(finishPoint.y-.08,${H/100}-finishPoint.y);
     if(abs(normalize(cross(dFdx(finishPoint), dFdy(finishPoint))).y)<.7)
      diffuseColor.rgb*=mix(.68,1.,smoothstep(0.,.26,wallEdge));
     else if(finishPoint.y>2.8)diffuseColor.rgb*=vec3(1.38,1.30,1.23);
    `:`diffuseColor.rgb*=texture2D(edgeShade,finishPoint.xz/${(edge.n*edge.unit/100).toFixed(6)}).r;`}
   `)
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    finishPoint=p;
    vMapUv=${uv}*${scale};
    vBumpMapUv=vMapUv;
   `)
  }
 }
 function materialMap(kind){
  if(kind==='linenLight'){
   if(!maps.has(kind)){
    const linen=texture(grain)
    linen.wrapS=linen.wrapT=T.RepeatWrapping
    linen.repeat.set(3,1)
    linen.generateMipmaps=true;linen.minFilter=T.LinearMipmapLinearFilter
    maps.set(kind,linen)
   }
   return maps.get(kind)
  }
  if(!kind||['opal','amber','steel','splash','enamel','sash'].includes(kind)||kind==='glass'||kind==='clearGlass')return null
  if(kind==='rubber')return rubber
  if(maps.has(kind))return maps.get(kind)
  if(kind==='frosted'||kind==='brushed'){
   // Broad soft reflections behind satin glass and fine horizontal brushing.
   const pixels=new Uint8Array(128*128*4)
   for(let j=0;j<128;j++)for(let i=0;i<128;i++){
    const k=4*(j*128+i),x=i/128,y=j/128
    const n=kind==='frosted'?145+38*y+42*Math.sin(11*x+2*y)+
     32*Math.cos(23*x)*Math.sin(4*y)+28*Math.sin(8*y)+.19*(grain[k]-220):
     217+22*Math.cos(6*x-1.6*y)+.29*(grain[j*512]-220)+.19*(grain[k]-220)
    const v=Math.max(0,Math.min(255,n))
    pixels.set([v,v,v,255],k)
   }
   const t=texture(pixels)
   t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
   maps.set(kind,t)
   return t
  }
  if(kind==='weave'){
   const data=new Uint8Array(128*128*4)
   for(let i=0;i<128;i++)for(let j=0;j<128;j++){
    const k=4*(i*128+j),warp=((i>>2)+(j>>2))%2===0
    const thread=(warp?i:j)%4,edge=thread===0||thread===3
    const yarn=grain[4*(128*(i>>2)*4+(j>>2)*4)]-220
    const n=Math.min(255,(edge?199:245)+(grain[k]-220)*.48+yarn*.63+(warp?2:-4))
    data.set([n,n,n,255],k)
   }
   const t=texture(data)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
   t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
   maps.set(kind,t)
   return t
  }
  if(kind==='wool'){
   const {rgba,n}=woolWeave()
   const t=new T.DataTexture(rgba,n,n,T.RGBAFormat)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(8,10)
   t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
   t.anisotropy=4;t.generateMipmaps=true;t.needsUpdate=true
   maps.set(kind,t)
   return t
  }
  const field=surfaceField(kind)
  if(field){
   const t=new T.DataTexture(new Uint8Array(field.rgba.buffer),field.n,field.n)
   t.colorSpace=T.SRGBColorSpace
   t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
   t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4
   t.needsUpdate=true;maps.set(kind,t)
   return t
  }
  const a=new Uint8Array(128*128*4)
  for(let i=0;i<128;i++)for(let j=0;j<128;j++){
   const k=4*(i*128+j)
   const wave=Math.sin(i*1.6+Math.sin(j*.08+i*.13)+Math.sin(j*.018)*3)
   const detail=kind==='clay'?(grain[k]<193?-47:-4):kind==='fabric'?(i%2===j%2?10:-12):kind==='oak'||kind==='walnut'?wave*13:0
   const n=kind==='gravel'?Math.min(255,125+grain[k]*.49+(grain[(k*7)%grain.length]-220)*.86):Math.min(255,172+grain[k]*.29+detail)
   a.set([n,n,n,255],k)
  }
  const t=texture(a)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
  maps.set(kind,t)
  return t
 }
 function primitive(s){
  const {w,d,h,axis,surface}=s
  if(lampProfiles[axis])return 'lampProfile'
  if(axis===18)return 'ink'
  if(melvaSections[axis])return 'melva'
  if(axis===9)return 'trayRim'
  if(axis===10)return 'trayBase'
  if(axis===8)return 'corner'
  if(axis===3)return 'sphere'
  if(axis===4||axis===5||axis===7)return 'ring/'+w+'/'+h
  if(axis>=0)return w<.05?'pin':'cylinder'
  if(s.device<0||Math.min(w,h,d)<.012)return 'box'
  return surface.mapKind==='fabric'?'cushion':'bevel'
 }
 function geometry(type,s,far=false){
  switch(type){
   case 'lampProfile':return new T.LatheGeometry(lampProfiles[s.axis].map(([x,y])=>new T.Vector2(x,y)),far?16:48)
   case 'ink':return new T.CircleGeometry(.5,far?12:40)
   case 'melva':{
    const {w,d,h}=melvaSections[s.axis],{vertices,faces}=melvaMesh(s.axis,far?2:5)
    const temp=new T.BufferGeometry()
    temp.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
    // Light falls off in the joins and along the fine sewn edge.
    const seam=[36.6,65,48][s.axis-11]
    const tones=vertices.flatMap(([x,y,z])=>{
     const height=(y+.5)*h
     const edge=Math.abs(x)>.485&&Math.abs(z)<.41
     const tuck=s.axis===12&&z>.38?Math.max(0,1-Math.abs(height-41)/12):0
     const shade=(Math.abs(height-seam)<.01?.64:1)*(edge?.74:1)*(1-.48*tuck)*(height<3?.69:1)
     return [shade,shade,shade]
    })
    temp.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    temp.setIndex(faces.flatMap(([a,b,c,d])=>d===undefined?[a,b,c]:[a,b,c,a,c,d]))
    temp.computeVertexNormals()
    const g=temp.toNonIndexed(),p=g.attributes.position,uv=[]
    temp.dispose()
    // Project the weave in centimetres on each face, including the crown.
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
    for(let i=0;i<p.count;i+=3){
     a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
     const n=b.sub(a).cross(c.sub(a)),x=Math.abs(n.x/w),y=Math.abs(n.y/h),z=Math.abs(n.z/d)
     for(let j=i;j<i+3;j++)uv.push((x>y&&x>z?p.getZ(j)*d:p.getX(j)*w)/16,
      (y>x&&y>z?p.getZ(j)*d:p.getY(j)*h)/16)
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    return g
   }
   case 'trayRim':return new T.LatheGeometry(trayProfile.map(([x,y])=>new T.Vector2(x,y)),far?20:64)
   case 'trayBase':return new T.CylinderGeometry(.5,.5,1,far?20:64)
   case 'corner':{
    const g=new T.BufferGeometry()
    const vertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,.5,.5]]
    const pos=[0,1,2,3,5,4,0,3,4,0,4,1,1,4,5,1,5,2,2,5,3,2,3,0].map(i=>vertices[i])
    g.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(pos.flatMap(([x,,z])=>[x+.5,z+.5]),2))
    g.computeVertexNormals()
    return g
   }
   case 'sphere':return new T.SphereGeometry(.5,far?8:16,far?6:10)
   case 'cylinder':case 'pin':return new T.CylinderGeometry(.5,.5,1,far?8:type==='pin'?10:22)
   case 'box':return new T.BoxGeometry(1,1,1)
   case 'bevel':case 'cushion':return new RoundedBoxGeometry(1,1,1,1,type==='bevel'?.012:.088)
   default:return new T.TorusGeometry(s.w/2,s.h/2,6,s.axis===7?16:32,s.axis===7?Math.PI:Math.PI*2)
  }
 }

 // Prebuild both levels outside draw. Use the closest point of the instance
 // group's bounding sphere, so a nearby object always keeps its full detail.
 const levels=new Map()
 const curved=new Set(['lampProfile','ink','melva','trayBase','trayRim','sphere','cylinder','pin'])
 function releaseMesh(m){
  const pair=levels.get(m)
  if(pair){pair.near.dispose();pair.far.dispose();levels.delete(m)}
  else m.geometry.dispose()
  m.dispose()
 }
 const lamps=[]
 function update(shapes,room){
  // Bound the lighting cost even when users duplicate lamps.
  const active=shapes.filter(s=>['amber','opal','linenLight'].includes(s.surface.mapKind)).slice(0,3)
  for(let i=0;i<Math.max(lamps.length,active.length);i++){
   const s=active[i]
   if(!lamps[i]){lamps[i]=new T.PointLight(0xffcc88,1,1.3,2);scene.add(lamps[i])}
   const l=lamps[i]
   l.visible=!!s
   if(!s)continue
   const amber=s.surface.mapKind==='amber'
   l.color.setHex(amber?0xff7a2c:0xffd294)
   l.position.set(s.x,s.y+(amber?.08:-.057),s.z)
   l.intensity=amber?.075:.05
  }
  renderer.shadowMap.needsUpdate=true
  // Scale a unit mesh and tint each instance. Different lengths and colours share a draw.
  const groups=new Map(),used=new Set()
  for(const s of shapes){
   const {mapKind,roughness,metalness}=s.surface
   const mat=[mapKind,roughness,metalness].join('/')
   const type=primitive(s)
   const glazing=mapKind==='sash'||mapKind==='glass'||mapKind==='clearGlass'
   const casts=!glazing&&s.h>.003&&(s.device>=0||mapKind==='steel'||mapKind==='paint'||s.surface.color===0xefe9de||s.axis===3||s.surface.color===0x344348)
   const key=[s.axis,type,mat,casts].join('/')
   if(!groups.has(key))groups.set(key,{list:[],type,mat,casts})
   groups.get(key).list.push(s)
  }
  for(const [key,m] of cache)if(!groups.has(key)||groups.get(key).list.length>m.instanceMatrix.count){
   scene.remove(m);releaseMesh(m);cache.delete(key)
  }
  for(const [key,{list,type,mat,casts}] of groups){
   const {surface,axis}=list[0],{mapKind,roughness,metalness}=surface
   used.add(mat)
   let mesh=cache.get(key)
   if(!mesh){
    const map=materialMap(mapKind)
    if(!materials.has(mat)){
     const field=surfaceField(mapKind)
     const m=new T.MeshStandardMaterial({
     vertexColors:mapKind==='weave',
     ...(mapKind==='amber'?{emissive:0xff4608,emissiveIntensity:.39}:
        mapKind==='opal'||mapKind==='linenLight'?{emissive:0xffc481,emissiveIntensity:.48}:{}),
     ...(field?{map,bumpMap:map,bumpScale:field.paint?.00065:.0016}:{}),
     ...(mapKind==='sash'?{transparent:true,opacity:.23,depthWrite:false}:{}),
     roughness,metalness,...(map&&!field?{map,...(['wool','brushed','frosted'].includes(mapKind)?{}:{roughnessMap:map}),bumpMap:map,bumpScale:mapKind==='wool'?.003:.001}:{}),
     ...(mapKind==='glass'||mapKind==='clearGlass'?{transparent:true,opacity:mapKind==='clearGlass' ? .19 : .32,depthWrite:false}:{})
     })
     if(field)finishMaterial(m,field)
     materials.set(mat,m)
    }
    mesh=new T.InstancedMesh(geometry(type,list[0]),materials.get(mat),Math.ceil(list.length*1.2))
    if(curved.has(type))levels.set(mesh,{near:mesh.geometry,far:geometry(type,list[0],true),small:false})
    mesh.castShadow=casts;mesh.receiveShadow=true
    scene.add(mesh);cache.set(key,mesh)
   }
   if(levels.has(mesh))mesh.geometry=levels.get(mesh).near
   mesh.count=list.length
   list.forEach((s,i)=>{
    dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.tilt,s.angle+(axis===5?Math.PI/2:0),s.roll,'YXZ')
    if(axis===4||axis===5||axis===7)dummy.scale.set(1,1,1)
    else dummy.scale.set(s.w,s.h,s.d)
    if(axis===0)dummy.rotateZ(Math.PI/2)
    if(axis===1)dummy.rotateX(Math.PI/2)
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
    const field=surfaceField(mapKind)
    mesh.setColorAt(i,paint.setHex(field?(field.paint?0xf0ebe7:field.slate?0xe4e4e4:0xb5ab9b):s.surface.color))
   })
   mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
   mesh.computeBoundingSphere()
  }
  for(const [id,m] of materials)if(!used.has(id)){m.dispose();materials.delete(id)}
  if(!contacts||room.A.length>contacts.instanceMatrix.count){
   if(contacts){scene.remove(contacts);contacts.dispose()}
   contacts=new T.InstancedMesh(patch,soft,Math.max(1,Math.ceil(room.A.length*1.2)))
   scene.add(contacts)
  }
  contacts.count=0
  for(const a of room.A)if(!a.off){
   const [x,z,w,d]=bounds(a)
   dummy.position.set((x+w/2)/100,.008+(a.contactHeight||0)/100,(z+d/2)/100);dummy.rotation.set(-Math.PI/2,0,0)
   const factor=portable(a)?(a.k===stoneware?.005:.009):.0125
   dummy.scale.set(w*factor,d*factor,1);dummy.updateMatrix();contacts.setMatrixAt(contacts.count++,dummy.matrix)
  }
  dummy.scale.set(1,1,1);contacts.instanceMatrix.needsUpdate=true;contacts.computeBoundingSphere()
  sun.target.position.set(room.W/200,0,room.D/200)
  const [north,hour]=room.light||[0,13]
  const day=(hour-6)/14,azimuth=Math.PI*(day+northDegrees(north)/180),height=Math.max(.035,Math.sin(day*Math.PI))
  sun.position.copy(sun.target.position).add(new T.Vector3(reach*1.35*Math.cos(azimuth),reach*1.75*height,reach*1.35*Math.sin(azimuth)))
  sun.intensity=2.8*height;sun.color.setRGB(1,.62+.34*height,.34+.53*height)
  scene.environmentIntensity=.38+.52*height
 }
 const dir=new T.Vector3(),look=new T.Vector3()
 function draw({w,h,resolution=1,walk,x,z,yaw,pitch,walkZoom=1,lookX,lookZ}){
  scene.background.setHex(walk&&outside?0xcde4ef:0xedf1ee)
  const rw=Math.max(1,Math.round(w*resolution)),rh=Math.max(1,Math.round(h*resolution))
  if(canvas.width!==rw||canvas.height!==rh)renderer.setSize(rw,rh,false)
  const distance=walk?0:orbitDistance(w/h)/100
  camera.aspect=w/h;camera.fov=walk?68:orbitFov;camera.zoom=walk?walkZoom:1
  camera.near=walk?.02:Math.min(.6,distance*.06)
  camera.far=Math.max(100,distance+reach*2);camera.updateProjectionMatrix()
  dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  if(walk)camera.position.set(x/100,1.62,z/100)
  else camera.position.set(lookX/100,lookY/100,lookZ/100).addScaledVector(dir,distance)
  camera.lookAt(look.copy(camera.position).sub(dir))
  const focal=h*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360))
  for(const [mesh,pair] of levels){
   const sphere=mesh.boundingSphere
   if(!sphere)continue
   const gap=camera.position.distanceTo(sphere.center)-sphere.radius
   pair.small=gap>0&&focal/gap<(pair.small?95:76)
   mesh.geometry=pair.small?pair.far:pair.near
  }
  renderer.render(scene,camera)
 }
 function dispose(){
  for(const l of lamps){scene.remove(l);l.dispose()}
  for(const m of cache.values())releaseMesh(m)
  for(const m of materials.values())m.dispose()
  for(const t of maps.values())t.dispose();contacts?.dispose();patch.dispose();soft.dispose();sun.shadow.dispose();target.dispose();rubber.dispose();shadow.dispose();renderer.dispose()
 }
 function stats(){
  return {groups:cache.size,materials:materials.size,levels:levels.size,
   reduced:[...levels.values()].filter(p=>p.small).length,
   textures:renderer.info?.memory.textures,geometries:renderer.info?.memory.geometries,
   triangles:renderer.info?.render.triangles}
 }
 return {update,draw,dispose,stats}
}
