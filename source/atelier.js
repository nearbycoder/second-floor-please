// A tiny workshop for the museum's models. All the solids in a sculpture are
// batched into a single indexed mesh. Pigment and finish travel with the vertices.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export const PI=Math.PI,TAU=PI*2
export const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
export const mix=(a,b,u)=>a+(b-a)*u
export const damp=(a,b,k,t)=>mix(a,b,1-Math.exp(-k*t))
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group()
  g.position.set(x,y,z)
  parent?.add(g)
  return g
}
export function rng(seed=2){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export const deco={
  gold:['#e39b3b',.29,.72],lightGold:['#ffce64',.26,.62],brass:['#c58436',.38,.76],bronze:['#744324',.46,.61],
  plum:['#501625',.43,.22],red:['#950c1d',.27,.36],lacquer:['#b60f19',.26,.33],wine:['#48091a',.36,.4],
  rubber:['#ff4a08',.49,.02,.14],lip:['#ff7624',.4,.03,.15],inner:['#b62d08',.49,.04],
  copper:['#357a71',.45,.41],verdigris:['#195157',.58,.27],slate:['#173441',.61,.16],
  iron:['#213644',.3,.55],porcelain:['#ffedcc',.21,.04],slip:['#5288a8',.34,.1],
  bone:['#f1d5a0',.68,.04],sand:['#b5815d',.85,.02],stone:['#d39a6b',.8,.02],cream:['#ebc294',.75,.01],
  grout:['#8b5e49',.94,.01],coal:['#241a20',.48,.04],ebony:['#22141b',.49,.15],
  light:['#ffe798',.46,.01,1.9],orange:['#ffab47',.41,.03,.84],aqua:['#73ffda',.42,.12,1.6],
  glass:['#0e3548',.25,.43,.04],silk:['#ffeece',.59,.02,.17],wool:['#197376',.89,.0,.07],lapel:['#25968b',.8,.01,.07],
  silver:['#eee2ca',.63,.08,.17],skin:['#fca477',.74,.01,.21],blush:['#e66b52',.81,0,.11],wood:['#733729',.61,.07]
}
// Lower tessellation on touch hardware keeps the same silhouettes and
// material choices. Gameplay geometry is determined independently in Blood.
let compact=false
export const compactModels=flag=>{compact=flag}
const cache=new Map()
const geom=(key,create)=>{
  if(!cache.has(key))cache.set(key,create())
  return cache.get(key)
}
const zAxis=vec(0,0,1),yAxis=vec(0,1,0)
export const turn=(rotation)=>{
  if(rotation?.isQuaternion)return rotation
  const [x=0,y=0,z=0]=rotation||[]
  return new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
}
export function pose(x=0,y=0,z=0,rotation,scale=[1,1,1]){
  return new T.Matrix4().compose(vec(x,y,z),turn(rotation),vec(...scale))
}
export function along(obj,a,b,axis=yAxis){
  const v=vec().subVectors(b,a)
  obj.position.copy(a).lerp(b,.5)
  obj.scale.y=Math.max(.0001,v.length())
  obj.quaternion.setFromUnitVectors(axis,v.normalize())
}
function paper(){
  const size=256, data=new Uint8Array(size*size*4), rand=rng(370)
  const grids=[2,4,8,16,32,64,128,256].map(n=>({n,v:Float32Array.from({length:n*n},()=>rand()-.5)}))
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=4*(j*size+i)
    let sum=0
    for(const {n,v} of grids){
      const a=i*n/size,b=j*n/size,x=a|0,y=b|0
      const sample=(dx,dy)=>v[((y+dy)%n)*n+(x+dx)%n]
      sum+=mix(mix(sample(0,0),sample(1,0),a-x),mix(sample(0,1),sample(1,1),a-x),b-y)
    }
    data[k]=clamp(128+sum*49,0,255)
    data[k+1]=128+rand()*126-63
    data[k+2]=128+rand()*126-63
    data[k+3]=255
  }
  const t=new T.DataTexture(data,size,size)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
  return t
}
const material=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,envMapIntensity:.57})
const grain=paper()
material.onBeforeCompile=(shader)=>{
  shader.uniforms.grain={value:grain}
  const vary='varying vec3 vFinish; varying vec3 vLocal;\n'
  shader.vertexShader='attribute vec3 finish;\n'+vary+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish; vLocal=position;')
  shader.fragmentShader=vary+'uniform sampler2D grain;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uvGrain=vLocal.xy * 0.59 + vec2(0.31,0.68)*vLocal.z;
      vec3 dust=texture2D(grain,uvGrain).rgb - 0.5;
      diffuseColor.rgb*=1.0+(dust.r*.49+dust.b*.18)*vFinish.x;
    `)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vFinish.x + dust.r*0.19, 0.15,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
    .replace('#include <normal_fragment_maps>',`normal=normalize(normal+vec3(dust.gb,0.)*(0.065*vFinish.x));`)
    .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vFinish.z*diffuseColor.rgb;`)
    .replace('#include <opaque_fragment>',`
      float edge = 1.-max(dot(normalize(vViewPosition),normal),0.);
      outgoingLight += vec3(1.,.62,.32)*edge*edge*edge*.105;
      #include <opaque_fragment>`)
}
export class Sculpture {
  constructor(){
    this.positions=[];this.normals=[];this.colors=[];this.finish=[];this.indices=[]
    this.basis=new T.Matrix4()
  }
  at(x,y,z,rotation,fn,scale){
    const prev=this.basis
    this.basis=prev.clone().multiply(pose(x,y,z,rotation,scale))
    fn(this)
    this.basis=prev
    return this
  }
  add(g,paint,x,y,z,scale=[1,1,1],rotation){
    const m=this.basis.clone().multiply(pose(x,y,z,rotation,scale))
    const nm=new T.Matrix3().getNormalMatrix(m)
    const [color,rough=.67,metal=.02,glow=0]=deco[paint]||(Array.isArray(paint)?paint:[paint])
    const c=new T.Color(color)
    const pos=g.getAttribute('position'),nor=g.getAttribute('normal')
    const offset=this.positions.length/3,v=vec()
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(m)
      this.positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize()
      this.normals.push(v.x,v.y,v.z)
      const shade=1+Math.min(v.y,0)*.19
      this.colors.push(c.r*shade,c.g*shade,c.b*shade)
      this.finish.push(rough,metal,glow)
    }
    if(g.index){
      for(let i=0;i<g.index.count;i++)this.indices.push(g.index.getX(i)+offset)
    }else for(let i=0;i<pos.count;i++)this.indices.push(i+offset)
    return this
  }
  box(p,x,y,z,w,h,d,r=0,rot){
    if(!r||(compact&&r<.021))return this.add(geom('box',()=>new T.BoxGeometry()),p,x,y,z,[w,h,d],rot)
    const key=['round',w,h,d,r].join('/')
    return this.add(geom(key,()=>new RoundedBoxGeometry(w,h,d,1,r)),p,x,y,z,undefined,rot)
  }
  ball(p,x,y,z,w,h=w,d=w,rot,n=12){
    if(compact)n=Math.max(7,Math.round(n*.682))
    return this.add(geom('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n*.68|0))),p,x,y,z,[w,h,d],rot)
  }
  cyl(p,x,y,z,top,bottom,h,rot,n=16){
    if(compact)n=Math.max(6,Math.round(n*.692))
    const ratio=top/Math.max(bottom,.0001)
    const g=geom('tube'+n+':'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n))
    return this.add(g,p,x,y,z,[bottom,h,bottom],rot)
  }
  rod(p,a,b,r,top=r,n=12){
    const v=vec(...b).sub(vec(...a)),mid=vec(...a).lerp(vec(...b),.5)
    const d=v.length()
    const q=new T.Quaternion().setFromUnitVectors(yAxis,v.normalize())
    return this.cyl(p,mid.x,mid.y,mid.z,top,r,d,q,n)
  }
  disc(p,x,y,z,r,h,n=28){
    return this.cyl(p,x,y,z,r,r,h,[PI/2,0,0],n)
  }
  ring(p,x,y,z,r,t,rot,n=32,arc=TAU){
    if(compact)n=Math.max(9,Math.round(n*.782))
    const key=['ring',r,t,n,arc].join(':')
    return this.add(geom(key,()=>new T.TorusGeometry(r,t,compact?5:7,n,arc)),p,x,y,z,undefined,rot)
  }
  lathe(p,x,y,z,profile,rot,n=28){
    if(compact)n=Math.max(10,Math.round(n*.72))
    return this.add(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n),p,x,y,z,undefined,rot)
  }
  shape(p,points,depth,x=0,y=0,z=0,rot,bevel=.008){
    const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)))
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
    return this.add(g,p,x,y,z,undefined,rot)
  }
  make(parent,x=0,y=0,z=0,shadow=true){
    const g=new T.BufferGeometry()
    for(const [name,data] of [['position',this.positions],['normal',this.normals],['color',this.colors],['finish',this.finish]]){
      g.setAttribute(name,new T.Float32BufferAttribute(data,3))
    }
    g.setIndex(this.indices)
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.castShadow=shadow
    mesh.receiveShadow=true
    mesh.position.set(x,y,z)
    parent?.add(mesh)
    return mesh
  }
}
export function lettering(parent,x,y,z,w,h,paint,draw,pixels=512){
  const canvas=document.createElement('canvas')
  canvas.width=pixels;canvas.height=Math.max(2,Math.round(pixels*h/w))
  const ctx=canvas.getContext('2d')
  if(paint){ctx.fillStyle=paint;ctx.fillRect(0,0,pixels,canvas.height)}
  ctx.textAlign='center';ctx.textBaseline='middle'
  draw(ctx,pixels,canvas.height)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:!paint,depthWrite:!!paint,toneMapped:false}))
  face.position.set(x,y,z)
  parent.add(face)
  return face
}
let halo
export function glow(parent,color,r,x=0,y=0,z=0,intensity=.6){
  if(!halo){
    const c=document.createElement('canvas');c.width=c.height=128
    const g=c.getContext('2d'),fill=g.createRadialGradient(64,64,0,64,64,64)
    fill.addColorStop(0,'#fff');fill.addColorStop(.23,'#ffffff62');fill.addColorStop(.52,'#ffffff1e');fill.addColorStop(1,'#ffffff00')
    g.fillStyle=fill;g.fillRect(0,0,128,128);halo=new T.CanvasTexture(c)
  }
  const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,depthWrite:false,opacity:intensity,blending:T.AdditiveBlending,transparent:true,toneMapped:false}))
  s.scale.set(r,r,1);s.position.set(x,y,z);parent.add(s)
  return s
}
export function studio(scene){
  // Painted cards in the reflected sky read as tall windows in polished brass.
  const w=256,h=128,data=new Float32Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,k=(y*w+x)*4
    const stripe=(u*10)%1
    const windows=v>.34&&v<.7&&stripe>.2&&stripe<.32
    const key=Math.exp(-(((u-.58)**2+(v-.69)**2)*64))
    const intensity=(windows?2.75:0)+.08+v*.45+4*key
    data[k]=intensity*(1.2-v*.29)
    data[k+1]=intensity*(.65+v*.34)
    data[k+2]=intensity*(.43+v*.69)
    data[k+3]=1
  }
  const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
  scene.environment=env
}
