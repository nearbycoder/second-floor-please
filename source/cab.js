import * as T from 'three'
import {Sculpture,PI,clamp,mix,damp,vec,group,along,glow} from './atelier.js'

function buildEdie(parent){
  const edie=group(parent,0,-.65,.045)
  const stool=new Sculpture()
  for(const sign of [-1,1]){
    stool.rod('brass',[.197*sign,.01,-.15],[-.197*sign,.333,-.15],.02)
    stool.rod('gold',[.197*sign,.01,.15],[-.197*sign,.333,.15],.02)
    stool.rod('brass',[.197*sign,.01,.15],[.197*sign,.01,-.15],.022)
    stool.ball('coal',.19*sign,.014,.17,.026)
  }
  stool.box('wood',0,.325,0,.48,.064,.36,.027)
  stool.disc('lightGold',0,.166,.18,.039,.028).make(edie)
  const lap=group(edie,0,.36,.008)
  const dress=new Sculpture()
  dress.ball('wool',0,.11,0,.212,.227,.16)
  dress.ball('wool',0,.018,.106,.248,.106,.257)
  dress.cyl('wool',0,-.06,.25,.23,.271,.147,[.12,0,0],20)
  dress.ball('#124951',0,-.135,.242,.27,.025,.26)
  dress.shape('lapel',[[-.188,.24],[-.073,.272],[.015,.011],[-.151,.161],[-.11,.17]],.022,-.012,.023,.105)
  dress.shape('lapel',[[.188,.24],[.073,.272],[-.015,.011],[.151,.161],[.11,.17]],.022,.012,.023,.105)
  for(const sign of [-1,1]){
    dress.rod('wool',[sign*.149,.195,.014],[sign*.232,.023,.155],.084,.064)
    dress.rod('lapel',[sign*.23,.026,.15],[sign*.082,.057,.257],.069,.054)
    dress.ball('wood',sign*.05,.07+.012*sign,.281,.089,.052,.058,[0,0,sign*.23])
    dress.ball('lightGold',sign*.143,.084,.224,.018)
    for(let i=0;i<3;i++)dress.ball('bronze',sign*(.02+.024*i),.064+.014*sign,.327,.019,.026,.017,null,7)
  }
  dress.ball('gold',-.137,.2,.151,.038,.038,.02)
  dress.ball('light',-.137,.2,.166,.014)
  dress.ball('skin',0,.314,0,.084,.119,.095)
  dress.ball('silk',0,.27,.00,.191,.062,.163,[0,0,.095])
  dress.ball('silk',0,.304,.02,.175,.049,.146,[0,0,-.129])
  dress.make(lap)
  const feet=group(edie,.024,.26,.334)
  const shoes=new Sculpture()
  for(const sign of [-1,1]){
    const x=sign*.084
    shoes.rod('skin',[x,0,0],[x-.037,-.193,.026*sign],.068,.038)
    shoes.ball('coal',x-.038,-.206,.042+.026*sign,.061,.046,.115,[.07,-.29,0])
    shoes.box('ebony',x-.032,-.228,-.019+.026*sign,.08,.058,.078,.01)
    shoes.ball('gold',x-.054,-.172,.076+.026*sign,.019,.012,.012)
  }
  shoes.make(feet)
  const head=group(lap,0,.465,.03)
  const face=new Sculpture()
  face.ball('#988f88',0,.054,-.048,.24,.226,.222)
  face.ball('silver',-.067,.225,-.08,.157,.141,.141)
  face.ball('silver',-.028,.236,-.117,.145,.123,.133)
  face.ball('skin',0,.004,.032,.211,.195,.195,null,20)
  face.ball('skin',0,-.092,.07,.173,.117,.136)
  face.ball('silver',-.122,.125,.04,.138,.102,.182,[0,.04,.65])
  face.ball('silver',.126,.125,.033,.137,.098,.181,[0,0,-.57])
  face.ball('silver',-.013,.198,-.001,.174,.093,.183,[0,0,.18])
  for(const sign of [-1,1]){
    face.ball('skin',sign*.201,-.017,.023,.039,.066,.059)
    face.ball('silk',sign*.217,-.074,.057,.026)
    face.ball('blush',sign*.118,-.049,.177,.037,.029,.021)
    face.ring('bronze',sign*.093,.012,.224,.073,.009,[0,.08*sign,.12*sign],22)
    face.rod('bronze',[sign*.162,.032,.214],[sign*.205,.041,.005],.008)
    face.rod('bronze',[sign*.056,.102,.197],[sign*.133,.108,.159],.011,.005)
  }
  face.rod('brass',[-.028,.014,.226],[.028,.014,.226],.01)
  face.ball('skin',0,-.017,.225,.042,.041,.05)
  for(let i=0;i<5;i++){
    const x=(i-2.5)*.022
    face.rod('wine',[x,-.091+3.8*x*x,.21],[(x+.022),-.091+3.8*(x+.022)**2,.21],.006)
  }
  face.make(head)
  const eyes=new Sculpture()
  for(const sign of [-1,1]){
    eyes.ball('coal',sign*.088,0,0,.017,.029,.018)
    eyes.ball('silk',sign*.088+.005,.012,.012,.006)
  }
  const blink=eyes.make(head,0,.018,.221)
  const mouth=new Sculpture().ball('plum',0,0,0,.043,.029,.019).make(head,0,-.085,.203)
  const scarf=group(lap,.14,.27,.07)
  const tail=[]
  for(let i=0;i<6;i++){
    const node=group(tail.at(-1)||scarf,i?.133:0,0,0)
    new Sculpture().box('silk',.067,0,0,.153,i===5?.117:.097,.021,.01)
      .box(i>3?'gold':'silk',.112,0,.012,.013,.093,.002).make(node)
    tail.push(node)
  }
  return {edie,lap,head,feet,tail,blink,mouth}
}

function cabin(parent){
  const b=new Sculpture()
  b.box('wine',0,0,-.462,1.48,1.53,.15,.06)
  b.box('wood',0,-.015,-.367,1.32,1.342,.078,.016)
  for(let n=-4;n<=4;n++){
    b.box(n%2?'#703326':'#87432b',.134*n,0,-.318,.126,1.31,.04,.01)
  }
  for(const sign of [-1,1]){
    b.box('red',sign*.703,0,.016,.157,1.493,1.018,.077)
    b.box('brass',sign*.608,.0,-.12,.026,1.282,.697,.013)
    b.box('lacquer',sign*.689,.007,.46,.178,1.493,.244,.068)
    b.box('gold',sign*.614,.004,.581,.028,1.323,.034,.014)
    b.box('brass',sign*.758,.001,.543,.03,1.31,.025,.011)
    b.cyl('gold',sign*.793,.056,.035,.183,.183,.124,[0,0,PI/2])
    b.cyl('bronze',sign*.865,.056,.035,.139,.139,.049,[0,0,PI/2])
    b.box('lightGold',sign*.5,.0,.551,.018,1.285,.026,.006)
    b.rod('gold',[sign*.48,-.11,.596],[sign*.48,.104,.596],.022)
    for(let i=0;i<6;i++){
      const y=-.623+i*.208
      b.rod('gold',[sign*.494,y,.541],[sign*.603,y+.211,.541],.012,.012,7)
      b.rod('brass',[sign*.603,y,.542],[sign*.494,y+.211,.542],.013,.013,7)
      b.disc('lightGold',sign*.55,y+.104,.555,.018,.009,8)
    }
    for(let i=0;i<3;i++)b.disc(i===1?'orange':'gold',sign*.531,.125*i-.17,-.275,.036,.023,12)
    b.box('gold',sign*.54,0,-.26,.032,1.29,.034,.009)
    b.box('plum',0,sign*.675,.026,1.52,.087,1.04,.04)
    b.box('red',0,sign*.748,.034,1.687,.198,1.176,.09)
    b.box('gold',0,sign*.816,.04,1.692,.051,1.181,.025)
    b.box('gold',0,sign*.663,.04,1.632,.034,1.17,.015)
    b.box('brass',0,sign*.858,.014,1.46,.052,1.064,.026)
    b.box('bronze',0,sign*.752,.62,1.33,.024,.012,.005)
    for(let i=-3;i<=3;i++)b.disc('gold',i*.211,.75*sign,.63,.018,.007,8)
    for(let i=0;i<3;i++){
      b.box(i===1?'lightGold':'gold',sign*i*.092,-.749,.654,.081,.192-i*.035,.03,.012,[0,0,-sign*i*.17])
      b.box('brass',sign*(.196+i*.078),.938,.242,.074,.365-i*.097,.174,.023)
    }
    b.ball('bronze',sign*.613,-.88,.353,.104,.042,.11)
  }
  b.box('wood',0,-.637,.053,1.213,.028,1.079)
  b.box('gold',0,-.621,.562,1.19,.025,.064,.008)
  b.cyl('gold',0,.606,.064,.233,.197,.07)
  b.ball('light',0,.571,.064,.197,.048,.19)
  b.disc('bronze',0,.893,.325,.367,.17,40)
  b.disc('light',0,.898,.424,.316,.036,40)
  b.ring('gold',0,.899,.448,.332,.031,undefined,38)
  for(let i=-4;i<=4;i++){
    const a=i*.341
    b.rod('brass',[.231*Math.sin(a),.899+.231*Math.cos(a),.449],[.298*Math.sin(a),.899+.298*Math.cos(a),.449],i%2?.008:.013)
  }
  b.ball('brass',0,.899,.486,.052)
  b.box('gold',0,.88,.085,1.15,.092,.88,.033)
  b.box('plum',0,.784,.661,.048,.063,.021,.01)
  b.make(parent)
  const needle=new Sculpture().rod('wine',[0,0,0],[0,.242,0],.019,.008)
    .shape('bronze',[[0,.29],[-.037,.195],[.037,.195]],.008).make(parent,0,.9,.47)
  glow(parent,'#ffb342',1.03,0,.985,.49,.35)
  glow(parent,'#ffb452',1.24,0,.556,.169,.39)
  return needle
}
function bellows(world,side){
  const upper=new Sculpture()
  upper.cyl('brass',0,0,0,.081,.092,1)
    .cyl('gold',0,-.067,0,.087,.094,.61)
    .cyl('bronze',0,.299,0,.093,.093,.075)
    .cyl('lightGold',0,.345,0,.097,.097,.042)
    .cyl('bronze',0,-.333,0,.099,.099,.049)
  const lower=new Sculpture().cyl('gold',0,0,0,.061,.073,1)
    .cyl('brass',0,-.126,0,.083,.088,.59)
    .cyl('gold',0,-.13,0,.086,.091,.424)
    .cyl('bronze',0,.217,0,.086,.086,.048)
    .cyl('lightGold',0,.158,0,.092,.093,.066)
  const elbow=new Sculpture().ball('bronze',0,0,0,.142)
    .disc('gold',0,0,0,.134,.252,16)
    .disc('bronze',0,0,.139,.086,.04,16)
    .disc('lightGold',0,0,.169,.056,.033,8).make(world)
  const clamp=new Sculpture().ball('brass',0,0,0,.126)
    .cyl('gold',0,.095,0,.12,.11,.112)
    .cyl('bronze',0,.143,0,.125,.126,.033)
  const rubber=new Sculpture()
  rubber.lathe('rubber',0,0,0,[[.083,.113],[.153,.114],[.153,.19],[.175,.203],[.195,.234],[.202,.279],[.233,.32],[.312,.375],[.356,.388],[.36,.43],[.317,.432],[.301,.404],[.252,.389],[.178,.353],[.133,.296],[.087,.275],[0,.274]])
  rubber.ring('lip',0,.413,0,.344,.033,[PI/2,0,0])
  rubber.ring('inner',0,.178,0,.149,.016,[PI/2,0,0])
  rubber.ring('lip',0,.233,0,.185,.012,[PI/2,0,0])
  rubber.cyl('inner',0,.29,0,.14,.114,.034)
  const wrist=group(world)
  clamp.make(wrist)
  const cup=rubber.make(wrist)
  return {side,upper:upper.make(world),lower:lower.make(world),wrist,cup,elbow,last:-1,squash:0,snap:1,from:vec(),tip:vec(),axis:vec(0,1,0)}
}
const up=vec(0,1,0)
export function makeCab(world){
  const root=group(world)
  const needle=cabin(root)
  const person=buildEdie(root)
  const arms=[bellows(world,-1),bellows(world,1)]
  let bump=0,bounce=0,breathe=0
  function update(sim,plates,dt,time,options){
    const {s,radius:R}=sim
    const {motion=1,talking=false,intro=1,title=false}=options
    const theta=s.x/R,si=Math.sin(theta),co=Math.cos(theta)
    const radial=vec(si,0,co)
    const across=vec(co,0,-si)
    const idle=title?Math.sin(time*1.4)*.038:0
    root.position.copy(radial).multiplyScalar(R+.34)
    root.position.y=s.y+idle+.07
    root.rotation.set(0,theta,s.roll*.85+idle,'YXZ')
    bump*=Math.exp(-dt*11)
    bounce=damp(bounce,bump,22,dt)
    root.scale.set(1+.09*bounce,1-.15*bounce,1)
    breathe+=dt
    const {edie,lap,head,feet,tail,blink,mouth}=person
    edie.position.x=mix(-2.58,0,clamp(intro*1.65,0,1))
    edie.position.z=.055+clamp(2.5-intro*3,0,1)*.91
    const walk=Math.max(0,1-intro*1.5)
    edie.position.y=-.65+walk*Math.abs(Math.sin(time*13))*.075
    lap.rotation.z=-s.roll*.52+motion*Math.sin(time*1.9)*.011
    lap.position.y=.36+Math.sin(breathe*2.4)*.009+bounce*.045
    head.rotation.y=damp(head.rotation.y,clamp(.043*s.vx+Math.sin(time*.76)*.19,-.5,.5),7,dt)
    head.rotation.x=clamp(-.012*s.vy-.08,-.22,.18)+bounce*.21+(talking?Math.sin(time*13)*.06:0)
    head.rotation.z=clamp(-s.roll*.47-.026*s.spin,-.37,.37)+Math.sin(time*.92)*.052
    feet.rotation.z=Math.sin(time*(walk?13:2.7))*(walk?.3:.09)+.045*s.vx
    feet.rotation.x=-.18+clamp(.041*s.vy,-.68,.51)
    blink.scale.y=time%4.28<.135?.07:1
    mouth.scale.y=talking?.4+.6*Math.abs(Math.sin(time*16)):.015
    needle.rotation.z=-clamp(1.23*s.vy/16+.22*Math.sin(time)+s.charge*.37,-1.33,1.33)
    for(let i=0;i<tail.length;i++){
      tail[i].rotation.z=(i===0?.4-.023*s.vy:-.094)+motion*Math.sin(time*5.6-i*.68)*(.14+.009*Math.abs(s.vy))
      tail[i].rotation.y=i===0?-.94:.28
    }
    root.updateMatrixWorld(true)
    for(const hand of arms){
      const {side,wrist,cup,elbow}=hand,id=side<0?s.left:s.right
      const target=vec(),direction=vec()
      const shoulder=root.localToWorld(vec(.847*side,.056,.035))
      if(id>=0){
        const p=plates[id],a=p.x/R
        const r=R-.38
        target.set(Math.sin(a)*r,p.y,Math.cos(a)*r)
        if(s.left===s.right)target.addScaledVector(vec(Math.cos(a),0,-Math.sin(a)),side*.318)
        direction.set(-Math.sin(a),0,-Math.cos(a))
      }else{
        const spread=1.44+.086*Math.sin(time*2.5+side)
        target.copy(root.localToWorld(vec(side*spread, title?side*.68:.09+.102*Math.sin(time*3+side)-clamp(s.vy*.042,-.66,.58),.14)))
        direction.copy(across).multiplyScalar(side*(title?.82:.74)).addScaledVector(radial,.42)
        direction.y=title?side*.62:-.4-clamp(s.vy*.049,-1.14,.82)
        direction.normalize()
      }
      if(hand.last!==id){
        hand.snap=0;hand.from.copy(hand.tip);hand.last=id;hand.squash=1
      }
      hand.snap=Math.min(1,hand.snap+dt*(id<0?7.6:12.5))
      hand.squash*=Math.exp(-dt*10)
      hand.tip.copy(hand.from).lerp(target,1-(1-hand.snap)**3)
      hand.axis.lerp(direction,1-Math.exp(-dt*(id<0?15:45))).normalize()
      wrist.quaternion.setFromUnitVectors(up,hand.axis)
      const bend=(id>=0?.21+s.charge*.38:0)+.23*hand.squash
      cup.scale.set(1+bend*.27,1-bend,1+bend*.27)
      wrist.position.copy(hand.tip).addScaledVector(hand.axis,-.433*(1-bend))
      const h=wrist.position
      const middle=elbow.position.copy(shoulder).lerp(h,.5)
      const slack=clamp(1.11-shoulder.distanceTo(h)*.22,.13,.74)
      middle.addScaledVector(across,side*slack*.62).addScaledVector(radial,.145)
      middle.y-=slack*(.73+.22*side*s.roll)
      elbow.rotation.y=theta
      along(hand.upper,shoulder,middle)
      along(hand.lower,middle,h)
    }
  }
  return {root,person,arms,update,impact:n=>{bump=Math.min(1,n/17)}}
}
