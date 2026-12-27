import {Sculpture,TAU,group,vec,rng} from './atelier.js'

// The broken plate is already absent from Blood. These painted pieces
// inherit its tangent and height, then fall clear of the playable surface.
export function porcelain(scene){
  const parts=[],random=rng(9281)
  function make(){
    const groupOfPieces=group(scene)
    for(let i=0;i<14;i++){
      const a=TAU*i/14,da=TAU/14
      const piece=new Sculpture(),r1=.17+random()*.217,r2=.17+random()*.178
      piece.shape('porcelain',[[r1,-.041],[.781,-.041],[.779*Math.cos(da),.78*Math.sin(da)],[r2,.097]],.066,0,0,0,null,.006)
      piece.ring('slip',0,0,.07,.66,.025,undefined,5,da)
      piece.ring('gold',0,0,.043,.785,.022,undefined,5,da)
      if(i%2===1)piece.disc('slip',.484,.109,.073,.051,.009,7)
      const obj=piece.make(groupOfPieces,0,0,0,false)
      obj.visible=false
      parts.push({obj,a,v:vec(),spin:vec(),age:3})
    }
  }
  function scatter(plate){
    if(!parts.length)make()
    for(const p of parts){
      const {obj,a,v,spin}=p
      p.age=0
      obj.position.copy(plate.position)
      obj.rotation.set(0,plate.rotation.y,a,'YXZ')
      obj.visible=true
      obj.scale.setScalar(1)
      const speed=1.8+random()*2.1
      v.set(Math.cos(a)*speed,Math.sin(a)*speed+random()*2.12,random()*2.15).applyAxisAngle(vec(0,1,0),plate.rotation.y)
      spin.set(8*(random()-.5),11*(random()-.5),6*(random()-.5))
    }
  }
  function tick(dt){
    for(const p of parts){
      if(!p.obj.visible)continue
      const {v,spin,obj}=p
      p.age+=dt
      if(p.age>=1.56){obj.visible=false;continue}
      obj.position.addScaledVector(v,dt)
      v.y-=18.85*dt
      obj.rotation.x+=spin.x*dt;obj.rotation.y+=spin.y*dt;obj.rotation.z+=spin.z*dt
      obj.scale.setScalar(Math.min(1,(1.56-p.age)*2.813))
    }
  }
  return {scatter,tick}
}
