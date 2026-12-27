import {PI,Sculpture,vec,group,along,rng,clamp} from './atelier.js'
import {makePigeon} from './props.js'

// A close shot of the same rig used in play. A bellhop tries very hard
// to keep up. Unpunched museum tickets are drifting back to the forecourt.
export function opening(scene,R){
  const set=group(scene)
  const bellhop=makePigeon(set,.824,true),friend=makePigeon(set,.54)
  const tickets=[],rand=rng(3811)
  const paper=new Sculpture()
  paper.box('silk',0,0,0,.317,.144,.007,.003)
  paper.box('wine',.132,0,0,.03,.147,.011)
  paper.box('wine',-.131,0,0,.03,.147,.011)
  paper.disc('red',0,0,.006,.055,.008,12)
  for(const sign of [-1,1]){
    for(let i=-1;i<=1;i++)paper.box('bronze',sign*.082,.029*i,.007,.035,.013,.004)
  }
  const master=paper.make(null,0,0,0,false)
  for(let i=0;i<28;i++){
    const card=master.clone()
    set.add(card)
    const x=(rand()<.5?-1:1)*(1.54+rand()*4.21)
    card.position.set(x,0,R-.4-rand()*4.6)
    card.scale.setScalar(.55+rand())
    tickets.push({card,phase:rand()*58,x})
  }
  const lanyard=group(scene,0,0,R+.221)
  const cable=new Sculpture().cyl('iron',0,0,0,.043,.043,1,undefined,12).make(lanyard)
  const eye=group(lanyard)
  const knot=new Sculpture().cyl('bronze',0,.1,0,.074,.053,.18)
  knot.ring('gold',0,0,0,.074,.032)
  knot.make(eye)
  for(const k of [-1,1]){
    new Sculpture().shape('red',[[0,0],[.245,.123],[.198,-.016],[.281,-.114]],.018).make(eye,0,.069,0).scale.x=k
  }
  const end=vec(0,5.24,0)
  function update(title,intro,time){
    set.visible=title
    lanyard.visible=!title&&intro<.895
    if(lanyard.visible){
      const recoil=clamp((intro-.764)/.137,0,1)
      eye.position.set(.217*Math.sin(recoil*6),1.013+recoil**2*4.12,.003)
      eye.rotation.z=-.1+Math.sin(recoil*12)*.42
      along(cable,eye.position,end)
    }
    if(!title)return
    bellhop.g.position.set(-1.426+.107*Math.sin(time*2.55),.696+.144*Math.cos(time*2.55),R-.512)
    bellhop.g.rotation.y=1.127
    bellhop.pose(time,true)
    friend.g.position.set(2.375-.266*Math.cos(time),-1.344+.139*Math.cos(time*2.57),R-1.324)
    friend.g.rotation.y=-1.43
    friend.pose(time+1.354,true)
    for(const {card,x,phase} of tickets){
      const z=time+phase
      card.position.x=x+.313*Math.sin(z*1.47)
      card.position.y=4.81-(z*1.21)%9.78
      card.rotation.set(Math.sin(z*2.31),.88*Math.sin(z*2.76),z*1.37)
    }
  }
  return {update}
}
