import {PI,TAU,group,Sculpture,lettering,glow} from './atelier.js'

// Its advertised destination has been amended by hand.
export function airship(scene){
  const vehicle=group(scene)
  const b=new Sculpture()
  b.ball('wine',0,0,0,4.94,1.572,1.572,null,32)
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    b.at(0,0,0,[a,0,0],()=>{
      b.ball(i%2?'#92372a':'#782431',0,.913,0,4.17,.762,.411,null,19)
      b.rod('brass',[3.38,1.046,0],[4.927,0,0],.013,.032,6)
      b.rod('brass',[-3.38,1.046,0],[-4.927,0,0],.013,.032,6)
    })
  }
  for(const k of [-1,1]){
    b.ring('gold',k*2.827,0,0,1.303,.056,[0,PI/2,0])
    b.ring('brass',k*3.567,0,0,1.094,.083,[0,PI/2,0])
    b.rod('gold',[2.182*k,-1.309,.6],[.86*k,-2.41,.336],.035)
    b.rod('gold',[2.182*k,-1.309,-.6],[.86*k,-2.41,-.336],.035)
    b.box('gold',0,0,k*1.647,4.29,1.179,.178,.069)
    if(k>0)b.shape('copper',[[-4.946,.476],[-4.926,2.293],[-4.288,2.24],[-3.339,.817]],.87,0,0,-.435,[0,0,0])
    if(k>0)b.shape('copper',[[-4.898,-.47],[-4.864,-1.68],[-4.306,-1.663],[-3.641,-.711]],.144,0,0,-.073)
    const face=group(vehicle,0,0,k*1.743)
    face.rotation.y=k<0?PI:0
    lettering(face,0,0,0,4.2,1.079,'#18333a',(c,w,h)=>{
      c.font='700 '+h*.77+'px Barlow';c.fillStyle='#ffe3b4'
      c.fillText(k<0?'← FLOOR 2 ?':'FLOOR 2 ? →',w/2,h*.479,w*.93)
    })
  }
  b.ball('gold',4.76,0,0,.294,.469,.472)
  b.box('wood',0,-2.426,0,2.411,.738,.884,.17)
  b.box('gold',0,-2.096,0,2.615,.147,1.151,.051)
  for(let i=-2;i<3;i++)for(const k of [-1,1])b.box('orange',i*.422,-2.39,k*.456,.299,.337,.037,.017)
  b.ball('bronze',-4.747,0,0,.384,.344,.349)
  b.make(vehicle,0,0,0,false)
  const prop=new Sculpture()
  for(let i=0;i<4;i++)prop.at(0,0,0,[i*PI/2,0,0],()=>{
    prop.ball('wood',0,.455,0,.082,.493,.097)
    prop.ball('gold',0,.896,0,.085,.122,.08)
  })
  const propeller=prop.make(vehicle,-5.128,0,0,false)
  glow(vehicle,'#ffb44b',.962,4.971,0,0,.66)
  return function update(clock,y,show){
    vehicle.visible=show&&y>11&&y<236
    if(!vehicle.visible)return
    const theta=.051*clock+.011*y+.72
    vehicle.position.set(-34.2*Math.sin(theta),y*.85+9.83+3.53*Math.cos(theta*4.43),-34.2*Math.cos(theta))
    vehicle.rotation.set(-.087,theta+PI,-.055*Math.sin(3*theta),'YXZ')
    propeller.rotation.x=clock*16
  }
}
