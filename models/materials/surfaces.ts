type TextureKind = "opal"|"amber"|"linenLight"|"clay"|"frosted"|"brushed"|"weave"|"wool"|"boards"|"slate"|"paint"|"enamel"|"steel"|"splash"|"sash"|"gravel"|"oak"|"walnut"|"rubber"|"fabric"|"tile"|"concrete"|"glass"|"clearGlass"
type Surface = {mapKind?:TextureKind,color:number,metalness:number,roughness:number}
// -1 box, 0..2 axial cylinders, 3 ellipsoid, 4/5 rings (Z/X), 6 tube, 7 arch, 8 triangular roof corner, 9 round rim, 10 round plate.
type Shape = {device:number,axis:number,x:number,y:number,z:number,angle:number,roll:number,tilt:number,w:number,h:number,d:number,surface:Surface}
// Plan coordinates for the centre, centimetres for lengths, metres in the scene.
// The same shape list drives WebGL and the offline renderer.
function shape(device:number,x:number,z:number,y:number,w:number,d:number,h:number,color:number,
               angle=0,axis=-1,mapKind?:TextureKind,tilt=0,roll=0):Shape{
 const metal=mapKind==='brushed'||mapKind==='steel'||color===0xa9bbc0||color===0xb78a4c||color===0x626e74
 const glossy=mapKind==='splash'||mapKind==='sash'||color===0xf6f8f6||color===0x233541||mapKind==='glass'||mapKind==='clearGlass'
 return {device,x:(x-leftEdge)/px/100,z:(z-topEdge)/px/100,y:y/100,
  w:w/100,d:d/100,h:h/100,roll,tilt,axis,angle,
  surface:{color,mapKind,roughness:mapKind==='amber'?.16:mapKind==='opal'?.38:mapKind==='wool'||mapKind==='weave'?.98:mapKind==='steel'?.52:mapKind==='boards'?.65:mapKind==='slate'?.77:mapKind==='paint'?.94:mapKind==='enamel'?.39:metal?.32:glossy?.24:mapKind==='fabric'?.9:.7,metalness:metal?.68:.035}}
}
const floorChoices:TextureKind[]=['oak','walnut','concrete']
const floorTones=[0xe3c39b,0x966347,0xc0c1ba]
function tint(c:number,f:number){
 return [16,8,0].reduce((n,k)=>n|(Math.min(255,Math.round(((c>>k)&255)*f))<<k),0)
}

function equipmentSurface(color:number):Surface{
  const metal=[0xa9bbc0,0xfbb64c,0x354249,0xc58b57,0x39393c,0xc42235,0xd8d9dc,0x8796a2,0xd9e1e4].includes(color)
  const enamel=[0x263139,0x404c54,0x191f24,0xf4f3ec,0xf06524].includes(color)
 return {color,metalness:metal?.67:enamel?.38:.04,roughness:metal?.31:enamel?.48:.78}
}
