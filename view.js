// Three.js adapter. Resources are built only when the room graph changes.
function createView(T,RoundedBoxGeometry,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.shadowMap.enabled=true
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
 function update(shapes,room){
  const groups=new Map(),used=new Set()
  for(const s of shapes){
   const key=[s.axis,s.w,s.h,s.d,s.surface.color].join('/')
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
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({...surface,...(floor?{map:rubber,roughnessMap:rubber,bumpMap:rubber,bumpScale:.001}:{}),...(color===0xc0eaff?{transparent:true,opacity:.27,depthWrite:false}:{})}))
    const geo=axis<0?new RoundedBoxGeometry(w,h,d,1,Math.min(.004,w/5,h/5,d/5)):new T.CylinderGeometry(w/2,w/2,h,24)
    mesh=new T.InstancedMesh(geo,materials.get(color),list.length)
    mesh.castShadow=list[0].device>=0&&h>.003;mesh.receiveShadow=true
    scene.add(mesh);cache.set(key,mesh)
   }
   mesh.count=list.length
   list.forEach((s,i)=>{
    dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.tilt,s.angle,s.roll,'YXZ')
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
  sun.position.copy(sun.target.position).add(new T.Vector3(-3,6,-5))
 }
 const dir=new T.Vector3(),look=new T.Vector3()
 function draw({w,h,walk,x,z,yaw,pitch,zoom,W,D,rackOnly}){
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.fov=walk?68:34;camera.updateProjectionMatrix()
  dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  if(walk)camera.position.set(x/100,1.62,z/100)
  else camera.position.set(W/200,rackOnly?.33:.92,D/200+.14).addScaledVector(dir,(rackOnly?1.98:Math.max(W,D+48)*.023)/(Math.min(1,camera.aspect)*zoom))
  camera.lookAt(look.copy(camera.position).sub(dir));renderer.render(scene,camera)
 }
 function dispose(){
  for(const m of cache.values()){m.geometry.dispose();m.dispose()}
  for(const m of materials.values())m.dispose()
  contacts?.dispose();patch.dispose();soft.dispose();sun.shadow.dispose();target.dispose();rubber.dispose();shadow.dispose();renderer.dispose()
 }
 return {update,draw,dispose}
}
