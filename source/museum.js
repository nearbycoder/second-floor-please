import {makeExhibits} from './exhibits.js'
import {shadow} from './props.js'
import * as T from 'three'
import {Sculpture,PI,TAU,clamp,vec,group,rng,lettering,glow,along} from './atelier.js'
import {ZONES} from './sim.js'

export function mount(node,R,x,y,offset=0){
  const a=x/R,r=R+offset
  node.position.set(Math.sin(a)*r,y,Math.cos(a)*r)
  node.rotation.y=a
  return node
}
// Each order changes as the museum outgrows the original building.
// Wall, pilaster, trim, capital, highlight, recess, window.
const orders=[
  ['sand','stone','brass','stone','cream','grout','glass'],
  ['#b66446','#d3a172','bronze','#9b5a43','#e1b37d','#633628',['#314b5b',.32,.46,.071]],
  ['#266764','verdigris','gold','copper','#81af92','#0e333a',['#0c3841',.24,.35,.138]],
  ['#c4c4b1','#595f83','brass','#747da2','porcelain','#434d6a',['#193c58',.36,.25,.111]],
  ['#5c312d','#623727','brass','bronze','gold','#261e24',['#071b24',.31,.35,.11]],
  ['#9c3a30','#2e6059','brass','copper','#ebbe86','#562026',['#47182a',.36,.2,.09]],
  ['#542c3f','#433044','brass','bronze','#df9857','#201632',['#8e4726',.42,.24,.37]]
]
function bay(b,i,style){
  const [wall,lintel,brass,cap,high,recess,pane]=orders[style]
  b.box(wall,0,.0,-.215,4.28,8,.4)
  b.disc(recess,0,1.11,.012,1.525,.069,24)
  b.box(recess,0,-.81,.02,3.06,3.89,.083)
  b.disc(pane,0,1.11,.046,1.39,.066,24)
  b.box(pane,0,-.76,.06,2.78,3.77,.069)
  b.ring(lintel,0,1.11,.081,1.522,.144,undefined,22,PI)
  b.ring(brass,0,1.11,.11,1.326,.048,undefined,20,PI)
  for(const s of [-1,1]){
    b.box(lintel,s*1.521,-.81,.116,.255,3.88,.241)
    b.box(brass,s*1.356,-.81,.127,.071,3.85,.081)
    b.box('iron',s*.651,-.762,.133,.059,3.76,.066)
    b.box(cap,s*1.528,1.122,.18,.454,.17,.39)
    b.box(high,s*1.528,1.22,.23,.503,.069,.421)
  }
  b.box('iron',0,-.752,.131,.077,3.768,.074)
  b.box('iron',0,1.107,.14,2.68,.078,.081)
  b.box('brass',0,-1.215,.13,2.68,.04,.075)
  for(let k=1;k<=7;k++){
    const a=PI*k/8
    b.rod(brass,[0,1.12,.133],[1.334*Math.cos(a),1.12+1.334*Math.sin(a),.133],.03,.032,5)
  }
  b.ring('brass',0,1.117,.164,.377,.036,undefined,12,PI)
  b.shape(lintel,[[-.146,2.43],[.146,2.43],[.25,2.99],[-.25,2.99]],.28,0,0,.062,undefined,0)
  b.box(high,0,-2.748,.172,3.54,.198,.53)
  b.box(lintel,0,-2.926,.088,3.24,.14,.376)
  b.box(recess,0,-3.19,.02,4.47,.354,.16)
  for(const [h,d,p,y] of [[.18,.4,cap,3.06],[.16,.623,high,3.23],[.36,.72,brass,3.49],[.14,.85,'gold',3.68],[.24,.87,lintel,3.84]]){
    b.box(p,0,y,.073,4.53,h,d)
  }
  const x=2.021
  b.cyl(lintel,x,-.2,.095,.261,.315,5.73,undefined,14)
  for(let j=-2;j<=2;j++){
    const a=j*.632
    b.cyl(wall,x+.285*Math.sin(a),-.2,.095+.285*Math.cos(a),.051,.071,5.36,undefined,7)
  }
  for(const [y,rad,h,p] of [[2.57,.36,.18,high],[2.728,.44,.15,brass],[2.922,.478,.25,'stone'],[-2.88,.38,.2,cap],[-3.074,.462,.2,high]])b.cyl(p,x,y,.098,rad,rad,h,undefined,12)
  if(style===2){
    // Gilded ribs and peacock-coloured conservatory glass.
    for(let k=-2;k<=2;k++){
      b.box(k%2===0?'#246d66':'#1a4a47',k*.502,-1.743,.131,.423,1.603,.012)
      b.shape('brass',[[-.159,0],[0,.289],[.159,0],[0,-.289]],.037,k*.502,-1.61,.144,null,0)
    }
    for(let k=0;k<5;k++)b.rod('copper',[1.2-k*.596,1.007,.203],[0,-.704,.186],.024,.036,6)
  }
  if(style===3){
    for(let k=-4;k<=4;k++){
      b.box('slip',k*.471,3.52,.456,.161,.161,.034,0,[0,0,PI*.25])
      b.box('slip',k*.471,-3.165,.13,.138,.138,.049,0,[0,0,PI*.25])
    }
    for(const sign of [-1,1])b.box('slip',sign*1.507,-.772,.249,.076,3.622,.042)
  }
  if(style===4){
    for(const sign of [-1,1])for(let j=0;j<6;j++){
      b.box('bronze',sign*1.517,j*.672-2.465,.256,.33,.172,.22)
      b.disc('brass',sign*1.517,j*.672-2.465,.386,.063,.063,7)
    }
    for(const k of [-1,0,1]){
      b.rod('brass',[k*.729,.8,.253],[k*.729,-.436,.253],.015,.015,5)
      b.ball('orange',k*.729,-.49,.253,.064,.104,.064,null,7)
    }
  }
  if(style===5||style===6){
    for(let j=-5;j<=5;j++){
      b.box(j%2?'wine':style===5?'stone':'red',.283*j,1.139,.248,.284,.32,.121)
      b.ball(j%2?'wine':style===5?'cream':'red',.283*j,.971,.246,.139,.122,.06,null,7)
    }
  }
  if(i%2===0){
    b.rod('bronze',[0,1.4,.21],[0,.527,.45],.023)
    b.cyl('gold',0,.53,.45,.046,.388,.207)
    b.ball('light',0,.37,.45,.273,.12,.273,undefined,10)
    b.rod('bronze',[0,.13,.45],[0,.27,.45],.042,.061)
  }
}
function architecture(R,style){
  const b=new Sculpture()
  const aStep=TAU/10
  for(let i=-4;i<=4;i++){
    const a=i*aStep,r=R-2.41
    b.at(Math.sin(a)*r,0,Math.cos(a)*r,[0,a,0],()=>bay(b,i,style))
  }
  return b.make(null,0,0,0,true)
}
function exterior(R,sim,scene){
  const pieces=[],facades=orders.map((_,n)=>architecture(R,n))
  for(let i=0;i<33;i++){
    const order=i<3?0:i<6?1:i<10?2:i<14?3:i<18?1:i<21?4:i<25?5:6
    const face=facades[order].clone()
    face.position.y=2.48+8*i
    face.rotation.y=Math.floor(i/4)*PI*.1
    pieces.push(face);scene.add(face)
  }
  const pipe=new Sculpture()
  for(const sign of [-1,1]){
    const a=sign*(sim.edge+.929)/R
    pipe.at(Math.sin(a)*R,0,Math.cos(a)*R,[0,a,0],()=>{
      pipe.cyl('copper',0,0,0,.276,.276,8,undefined,16)
      for(let j=-2;j<2;j++){
        pipe.cyl('brass',0,j*2,0,.352,.352,.176)
        pipe.cyl('gold',0,j*2+.051,0,.36,.36,.054)
        pipe.box('iron',0,j*2,-1,.24,.27,1.79)
      }
      pipe.cyl('bronze',.414*sign,0,.003,.068,.068,8,undefined,10)
    })
  }
  const rail=pipe.make()
  for(const [i,face] of pieces.entries()){
    if((i>=25&&i<29)||i===32){
      const hollow=group(scene,0,face.position.y,0)
      scene.remove(face);pieces[i]=hollow
      hollow.add(rail.clone())
    }else {face.add(rail.clone());face.children[0].rotation.y=-face.rotation.y}
  }
  return pieces
}

function balcony(parent,R,s,i,goal){
  const g=mount(group(parent),R,s.x,s.y,0)
  const b=new Sculpture()
  if(i===0){
    b.cyl('stone',0,-1.06,-R,R+2.84,R+2.84,.52,undefined,80)
    b.cyl('grout',0,-1.63,-R,R+3.17,R+3.17,.62,undefined,80)
    b.cyl('copper',0,-2.19,-R,R+3.26,R+3.26,.68,undefined,80)
    b.cyl('gold',0,-1.883,-R,R+3.28,R+3.28,.082,undefined,80)
    for(let j=-11;j<=11;j++)b.at(0,0,-R,[0,j*.128,0],()=>{
      b.box(j%2?'#ac8362':'#d4b28a',0,-.812,R+.52,1.225,.041,4.52)
      b.box('brass',0,-.786,R+2.68,1.481,.029,.085)
    })
  }else{
    const roof=s.y===goal
    const count=Math.ceil(s.half*2)
    const w=s.half*2/count
    for(let j=0;j<count;j++){
      const a=(w*(j+.5)-s.half)/R
      b.at(0,0,-R,[0,a,0],()=>{
        b.box(roof?'red':'copper',0,-.934,R-.5,w*1.17,.255,3.75)
        b.box('gold',0,-.829,R+1.39,w*1.18,.087,.117)
        b.box('bronze',0,-1.105,R+1.38,w*1.17,.197,.18)
        b.box('cream',0,-1.239,R+1.19,w*1.17,.091,.34)
        b.box('brass',0,-1.38,R-.5,w*.182,.316,3.43)
        b.rod('copper',[0,-2.94,R-2.1],[0,-1.361,R+.836],.103,.16,8)
        b.disc('gold',0,-1.111,R+1.475,.069,.061,8)
      })
    }
  }
  b.make(g)
  return g
}
function gripModel(kind){
  const b=new Sculpture(),single=kind===1,china=kind===2
  const r=single?.467:.764
  b.cyl('iron',0,0,-.946,.239,.322,1.83,[PI/2,0,0],12)
  b.disc('bronze',0,0,-.238,r+.09,.211)
  b.disc(china?'wine':'brass',0,0,-.113,r+.068,.177)
  b.ring(china?'bronze':'gold',0,0,-.041,r+.032,.062)
  b.disc(china?'porcelain':'slate',0,0,-.037,r,.077)
  b.ring(china?'slip':'lightGold',0,0,.02,r*.79,.024)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    b.disc(china?'slip':'bronze',Math.cos(a)*r*.911,Math.sin(a)*r*.911,.021,.027,.032,8)
  }
  for(const s of single?[0]:[-1,1]){
    const x=s*.271,rr=single?.248:.237
    b.disc(china?'wine':'bronze',x,0,.023,rr,.052,20)
    b.disc(china?'brass':'gold',x,0,.051,rr*.85,.031,20)
    b.disc(china?'plum':'brass',x,0,.07,rr*.44,.012,14)
    b.disc(china?'porcelain':'lightGold',x,0,.081,rr*.2,.015,12)
  }
  if(!single)for(const s of [-1,1]){
    b.shape(china?'slip':'gold',[[-.131,.316],[0,.454],[.131,.316],[0,.367]],.022,0,0,.039,[0,0,s<0?PI:0],0)
  }
  if(china)for(const [x,y,k] of [[.49,.45,-.12],[-.42,-.52,.16],[-.5,.4,.086]]){
    b.rod('slip',[x*1.15,y*1.15,.091],[x+k,y*.83,.091],.02)
    b.rod('slip',[x+k,y*.83,.091],[x*.52,y*.62,.091],.02)
  }
  return b.make()
}
const active=new T.MeshBasicMaterial({color:'#5effc0',toneMapped:false})
const near=new T.MeshBasicMaterial({color:'#ffffd9',toneMapped:false})
const warning=new T.MeshBasicMaterial({color:'#ff6540',toneMapped:false})
const waiting=new T.MeshBasicMaterial({color:'#ffbc52',toneMapped:false})
const fragileRim=new T.MeshBasicMaterial({color:'#ff6846',toneMapped:false})
export function buildMuseum(scene,sim){
  const R=sim.radius
  const pieces=exterior(R,sim,scene)
  const landings=sim.shelves.map((s,i)=>balcony(scene,R,s,i,sim.goal))
  const models=[0,1,2].map(gripModel)
  const plates=[]
  for(let i=0;i<sim.count;i++){
    const p=sim.plate(i,0)
    const holder=group(scene)
    const r=p.kind===1?.536:.842
    const metal=models[p.kind].clone()
    const ring=new T.Mesh(new T.TorusGeometry(r,.061,7,44),active)
    ring.position.z=.061
    holder.add(metal,ring)
    const flare=glow(holder,'#85ffdc',3.5,0,0,.101,.42)
    const halo=new T.Mesh(new T.RingGeometry(r+.049,r+.078,48),near)
    halo.position.z=.036
    holder.add(halo)
    const base=sim.plate(i,-p.phase/(p.rate||1))
    const pivot=vec()
    let arm
    if(p.motion===3||p.motion===4){
      if(p.motion===3)base.x-=p.radius
      if(p.motion===4)base.y+=2.86
      const o=mount(group(scene),R,base.x,base.y,-1.28)
      pivot.copy(o.position)
      arm=new Sculpture().box('brass',0,0,0,.167,1,.117).box('gold',0,0,.065,.066,1,.051).make(scene)
    }
    if(p.motion===1||p.motion===2){
      const rail=mount(group(scene),R,base.x,base.y,-1.48)
      const b=new Sculpture()
      const d=p.radius*2
      b.box('iron',0,0,0,d+.6,.32,.19,.065)
      b.box('gold',0,0,.089,d+.38,.093,.049)
      for(const k of [-1,1])b.disc('brass',k*p.radius,0,.057,.215,.21,12)
      if(p.motion===2)rail.rotation.z=PI/2
      b.make(rail)
    }
    plates.push({...p,id:i,holder,metal,ring,flare,halo,pivot,arm,r})
  }
  const galleries=makeExhibits(scene,sim,plates)
  const baseY=[4.6,22.24,50.8,82.41,112.03,142.7,171.72,202.2,235.8,261.832]
  const signs=baseY.map((y,i)=>{
    const x=[0,3.7,1.5,4.67,-4.7,-.2,-3,4.2,0,0][i]
    const g=mount(group(scene),R,x,y,i===4?-.959:-1.68)
    const b=new Sculpture(),width=i===0?6.61:5.06
    b.box('bronze',0,0,-.064,width,.977,.207,.068)
    b.box('gold',0,0,.025,width-.072,.889,.079,.035)
    b.box('slate',0,0,.076,width-.18,.767,.062,.03)
    for(const k of [-1,1])for(let j=0;j<3;j++)b.box('brass',k*(width*.5+.21-j*.071),0,-.107,.16,.84-j*.17,.115)
    b.make(g)
    lettering(g,0,0,.118,width-.35,.768,null,(ctx,w,h)=>{
      ctx.fillStyle='#ffdf9a'
      ctx.font='700 '+h*.338+'px Barlow, sans-serif'
      ctx.fillText(i===0?'A D M I S S I O N   •   F R E E':i===9?'F O R   4 3   Y E A R S   O F   S E R V I C E':'M E Z Z A N I N E    1  /  '+(i*13+1),w*.5,h*.245,w*.95)
      ctx.font='900 '+h*.479+'px Fraunces,serif'
      ctx.fillText((i===0?'Museum of Upstairs':i===9?'Edith Bell & the lift':ZONES[i]),w*.5,h*.677,w*.962)
    },768)
    return g
  })
  const pediment=new Sculpture()
  for(const sign of [-1,1]){
    pediment.box('wood',1.104*sign,.74,0,2.127,3.148,.13,.04)
    pediment.box('brass',2.21*sign,.65,0,.36,3.51,.46,.052)
    pediment.box('glass',1.106*sign,1.111,.068,1.701,1.867,.148)
    for(let j=0;j<5;j++)pediment.box('gold',(j*.33+.44)*sign,1.11,.15,.037,1.839,.027)
    pediment.box('brass',.111*sign,.539,.169,.069,.672,.103,.019)
  }
  for(let j=-10;j<=10;j++){
    const c=j%2?'wine':'cream'
    pediment.box(c,j*.266,2.551,.66,.275,.127,1.55,0,[.257,0,0])
    pediment.ball(c,j*.266,2.306,1.387,.136,.186,.067,null,10)
  }
  pediment.box('gold',0,2.366,1.371,5.68,.079,.151)
  pediment.make(mount(group(scene),R,0,0,-2.051))
  const end=new Sculpture()
  end.box('plum',0,1.11,0,5,4,.23,.108)
  end.box('red',0,1.11,.115,4.7,3.7,.169,.066)
  for(let j=-4;j<=4;j++)end.box('brass',.577*j,1.06,.232,.049,3.77,.062)
  const top=mount(group(scene),R,0,sim.goal,-1.3)
  end.make(top)
  const coin=group(top,0,1.56,.408)
  const badge=new Sculpture().disc('slate',0,0,0,1.164,.184,48)
  badge.ring('gold',0,0,.068,1.178,.073,undefined,48)
  badge.ring('brass',0,0,-.066,1.18,.075,undefined,48)
  badge.make(coin)
  lettering(coin,0,0,.114,2,2,null,(ctx,w,h)=>{ctx.fillStyle='#f6d294';ctx.font='900 430px Fraunces,serif';ctx.fillText('2',w/2,h*.446)})
  const laurels=new Sculpture()
  for(let i=0;i<24;i++){
    const a=i*TAU/24
    laurels.at(0,0,-.11,[0,0,a],()=>{
      laurels.box(i%3?'brass':'lightGold',0,.94,0,.048,i%3?.155:.245,.024)
    })
  }
  laurels.make(coin)
  const bell=group(coin,0,.477,-.74)
  const brass=new Sculpture()
  brass.ring('brass',0,.123,0,.126,.037)
  brass.lathe('gold',0,0,0,[[0,.063],[.132,.061],[.157,.015],[.264,-.032],[.313,-.109],[.348,-.232],[.386,-.461],[.433,-.583],[.549,-.702],[.6,-.728],[.611,-.793],[.58,-.821],[.543,-.823],[.489,-.74],[.363,-.57],[.287,-.312],[0,-.264]].reverse(),null,36)
  brass.ring('lightGold',0,-.765,0,.592,.03,[PI/2,0,0])
  brass.ring('bronze',0,-.553,0,.415,.018,[PI/2,0,0])
  brass.ring('brass',0,-.164,0,.332,.028,[PI/2,0,0])
  brass.make(bell)
  const ringer=new Sculpture().rod('bronze',[0,-.22,0],[0,-.85,0],.033).ball('gold',0,-.874,0,.15).make(bell)
  const halo=glow(bell,'#ffd082',3.38,0,-.286,.06,.33)
  const spotlights=[]
  for(const k of [-1,1])for(let j=0;j<7;j++){
    const bulb=new Sculpture().disc('light',0,0,0,.078,.053,14).make(top,k*2.23,-.43+j*.51,.272)
    spotlights.push(bulb)
  }
  const temp=vec()

  const contact=shadow(scene,0,-.748,0,3.39,2.055,.65)
  function update(time,focus,motion=1,berth,dt,arrival,outro){
    const {s}=sim
    galleries.update(time,s,dt*motion)
    top.visible=s.y>237
    if(top.visible){
      const flip=motion?clamp((arrival-.25)/.72,0,1):+(arrival>.55)
      const morph=flip*flip*(3-2*flip)
      coin.rotation.y=PI*morph
      coin.position.y=1.56+.426*morph
      coin.position.z=.408+Math.sin(PI*morph)*1.143
      const swing=outro>0?Math.exp(-outro*.96)*Math.sin(outro*12.6):Math.sin(time*2.151)*.047
      bell.rotation.z=motion*swing*.764
      ringer.rotation.z=-motion*swing*.372
      halo.material.opacity=outro>0?.649:.274
      for(let j=0;j<spotlights.length;j++)spotlights[j].visible=arrival>.38+(j%7)*.078
    }
    contact.visible=false
    for(const shelf of sim.shelves){
      const h=s.y-shelf.y
      if(h<0||h>2.9||Math.abs(s.x-shelf.x)>shelf.half+sim.foot(shelf)||(s.express&&shelf.y!==0&&shelf.y!==sim.goal))continue
      contact.visible=true;contact.material.opacity=.641*(1-h/3)
      contact.position.set((R+.34)*Math.sin(berth/R),shelf.y-.737,(R+.34)*Math.cos(berth/R))
      contact.rotation.set(-PI/2,berth/R,0,'YXZ')
    }
    for(const a of pieces)a.visible=Math.abs(a.position.y-s.y)<24
    for(const a of signs)a.visible=Math.abs(a.position.y-s.y)<22
    for(const [i,a] of landings.entries())a.visible=Math.abs(a.position.y-s.y)<22&&(!s.express||i===0||i===landings.length-1)
    for(const p of plates){
      const {id,holder,metal,ring,flare,halo,arm,pivot}=p
      if(p.motion)sim.read(id,p)
      holder.visible=Math.abs(p.y-s.y)<23 && s.broken!==id
      if(arm)arm.visible=holder.visible
      if(!holder.visible)continue
      mount(holder,R,p.x,p.y,-.46)
      if(arm){
        temp.copy(holder.position).multiplyScalar(1-.8/(R-.46))
        temp.y=holder.position.y
        along(arm,pivot,temp)
      }
      const usable=sim.can(id),chosen=id===focus,fragile=id===s.china
      ring.material=fragile?warning:usable?active:p.kind===2?fragileRim:waiting
      halo.visible=(usable||s.pending===id)&&id!==s.left&&id!==s.right
      halo.material=chosen?near:active
      halo.scale.setScalar(1.046+motion*.044*Math.sin(time*4.4)+(chosen?.085:0))
      flare.visible=usable||fragile
      flare.material.opacity=fragile?.57+.31*Math.sin(time*14):.26+.09*Math.sin(time*4)
      flare.material.color.set(fragile?'#ff4c1c':'#4bffbc')
      metal.rotation.z=fragile&&s.crack<1?Math.sin(time*54)*.04:0
    }
  }
  return {plates,update}
}
