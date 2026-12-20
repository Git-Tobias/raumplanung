// Three.js adapter. Resources are built only when the room graph changes.
function createView(T,RoundedBoxGeometry,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.1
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
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:35})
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
 const woods=new Map()
 function grainMap(color){
  if(woods.has(color))return woods.get(color)
  const a=new Uint8Array(256*256*4)
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
   const k=4*(i*256+j),floor=color===0xdebd8d||color===0x936548
   const wave=Math.sin(i*1.6+Math.sin(j*.08+i*.13)+Math.sin(j*.018)*3)
   const n=floor&&i%32===0?153:Math.min(255,217+grain[k%grain.length]/12+(color===0xb6b8b6?0:wave*14))
   a.set([n,n,n,255],k)
  }
  const t=new T.DataTexture(a,256,256);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
  woods.set(color,t);return t
 }
 function update(shapes,room){
  renderer.shadowMap.needsUpdate=true
  const groups=new Map(),used=new Set()
  for(const s of shapes){
   const sizes=s.axis===3?[]:s.axis===6||s.axis>=0&&s.axis<=2?[s.w<.05]:[s.w,s.h,s.d]
   const key=[s.axis,...sizes,s.surface.color].join('/')
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(s)
  }
  for(const [key,m] of cache)if(!groups.has(key)||groups.get(key).length>m.instanceMatrix.count){
   scene.remove(m);m.geometry.dispose();m.dispose();cache.delete(key)
  }
  for(const [key,list] of groups){
   const {w,h,d,surface,axis}=list[0],color=surface.color
   used.add(color)
   let mesh=cache.get(key)
   if(!mesh){
    const floor=color===0x59666c
    const map=floor?rubber:[0xdebd8d,0x936548,0xb6b8b6,0xcda373,0xc79c70,0xbf9d72,0xba9166].includes(color)?grainMap(color):null
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({...surface,...(map?{map,roughnessMap:map,bumpMap:map,bumpScale:.001}:{}),...(color===0xc0eaff?{transparent:true,opacity:.27,depthWrite:false}:{})}))
    let geo
    if(axis===3)geo=new T.SphereGeometry(.5,20,12)
    else if(axis===4||axis===5||axis===7)geo=new T.TorusGeometry(w/2,h/2,8,axis===7?16:36,axis===7?Math.PI:Math.PI*2)
    else if(axis>=0)geo=new T.CylinderGeometry(.5,.5,1,w<.05?12:28)
    else if(Math.min(w,h,d)<.012)geo=new T.BoxGeometry(w,h,d)
    else geo=new RoundedBoxGeometry(w,h,d,1,Math.min(.005,w/5,h/5,d/5))
    mesh=new T.InstancedMesh(geo,materials.get(color),list.length)
    mesh.castShadow=color!==0xc0eaff&&h>.003&&(list[0].device>=0||color===0xe2dbcf);mesh.receiveShadow=true
    scene.add(mesh);cache.set(key,mesh)
   }
   mesh.count=list.length
   list.forEach((s,i)=>{
    dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.tilt,s.angle+(axis===5?Math.PI/2:0),s.roll,'YXZ')
    if(axis===6||axis>=0&&axis<=3)dummy.scale.set(s.w,s.h,s.d)
    else dummy.scale.set(1,1,1)
    if(axis===0)dummy.rotateZ(Math.PI/2)
    if(axis===1)dummy.rotateX(Math.PI/2)
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
   })
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()
  }
  for(const [color,m] of materials)if(!used.has(color)){m.dispose();materials.delete(color)}
  if(contacts){scene.remove(contacts);contacts.dispose()}
  contacts=new T.InstancedMesh(patch,soft,room.A.length);contacts.count=0
  for(const a of room.A)if(!a.off){
   const [x,z,w,d]=bounds(a)
   dummy.position.set((x+w/2)/100,.008,(z+d/2)/100);dummy.rotation.set(-Math.PI/2,0,0)
   dummy.scale.set(w/80,d/80,1);dummy.updateMatrix();contacts.setMatrixAt(contacts.count++,dummy.matrix)
  }
  dummy.scale.set(1,1,1);contacts.instanceMatrix.needsUpdate=true;scene.add(contacts)
  sun.target.position.set(room.W/200,0,room.D/200)
  const [north,hour]=room.light||[0,13]
  const day=(hour-6)/14,azimuth=Math.PI*(day+north/2),height=Math.max(.035,Math.sin(day*Math.PI))
  sun.position.copy(sun.target.position).add(new T.Vector3(7*Math.cos(azimuth),9*height,7*Math.sin(azimuth)))
  sun.intensity=2.8*height;sun.color.setRGB(1,.62+.34*height,.34+.53*height)
  scene.environmentIntensity=.38+.52*height
 }
 const dir=new T.Vector3(),look=new T.Vector3()
 function draw({w,h,walk,x,z,yaw,pitch,zoom,walkZoom=1,W,D,lookX,lookZ}){
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.fov=walk?68:34;camera.zoom=walk?walkZoom:1;camera.updateProjectionMatrix()
  dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  if(walk)camera.position.set(x/100,1.62,z/100)
  else camera.position.set(lookX/100,.92,lookZ/100).addScaledVector(dir,(Math.max(W,D+48)*.023)/(Math.min(1,camera.aspect)*zoom))
  camera.lookAt(look.copy(camera.position).sub(dir));renderer.render(scene,camera)
 }
 function dispose(){
  for(const m of cache.values()){m.geometry.dispose();m.dispose()}
  for(const m of materials.values())m.dispose()
  for(const t of woods.values())t.dispose();contacts?.dispose();patch.dispose();soft.dispose();sun.shadow.dispose();target.dispose();rubber.dispose();shadow.dispose();renderer.dispose()
 }
 return {update,draw,dispose}
}
