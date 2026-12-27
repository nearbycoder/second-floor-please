import * as T from 'three'
import {Sculpture,PI,clamp,mix,damp,vec,group,along,glow} from './atelier.js'

function buildEdie(parent){
  const edie=group(parent,0,-.65,.045)
  const folding=group(edie)
  const stool=new Sculpture()
  for(const sign of [-1,1]){
    stool.rod('brass',[.197*sign,.01,-.15],[-.197*sign,.333,-.15],.02)
    stool.rod('gold',[.197*sign,.01,.15],[-.197*sign,.333,.15],.02)
    stool.rod('brass',[.197*sign,.01,.15],[.197*sign,.01,-.15],.022)
    stool.ball('coal',.19*sign,.014,.17,.026)
  }
  stool.box('wood',0,.325,0,.48,.064,.36,.027)
  stool.disc('lightGold',0,.166,.18,.039,.028).make(folding)
  const handle=new Sculpture()
  handle.rod('brass',[0,.302,.134],[0,.497,.128],.014)
  handle.rod('brass',[0,.302,-.134],[0,.497,-.128],.014)
  handle.rod('brass',[0,.497,-.128],[0,.497,.128],.018)
  handle.make(folding)
  const lap=group(edie,0,.36,.008)
  const dress=new Sculpture()
  dress.ball('wool',0,.11,0,.212,.227,.16)
  const skirt=new Sculpture()
  skirt.ball('wool',0,.018,.106,.248,.106,.257)
  skirt.cyl('wool',0,-.06,.25,.23,.271,.147,[.12,0,0],20)
  skirt.ball('#124951',0,-.135,.242,.27,.025,.26)
  const hem=skirt.make(lap)
  const arms=[]
  dress.shape('lapel',[[-.188,.24],[-.073,.272],[.015,.011],[-.151,.161],[-.11,.17]],.022,-.012,.023,.105)
  dress.shape('lapel',[[.188,.24],[.073,.272],[-.015,.011],[.151,.161],[.11,.17]],.022,.012,.023,.105)
  for(const sign of [-1,1]){
    const arm=group(lap,sign*.149,.195,.014)
    const cuff=group(arm,sign*.083,-.172,.141)
    new Sculpture().rod('wool',[0,0,0],[sign*.083,-.172,.141],.084,.064)
      .ball('wool',sign*.083,-.172,.141,.066).make(arm)
    const hand=new Sculpture()
    hand.rod('lapel',[0,0,0],[-sign*.15,.034,.102],.069,.054)
    hand.ball('wood',-sign*.182,.047+.012*sign,.126,.089,.052,.058,[0,0,sign*.23])
    hand.ball('lightGold',-sign*.089,.061,.069,.018)
    hand.ball('bronze',-sign*.136,.085,.138,.033,.027,.03)
    for(let i=0;i<3;i++)hand.ball('bronze',-sign*(.212-.024*i),.041+.014*sign,.172,.019,.026,.017,null,7)
    hand.make(cuff)
    arms.push({arm,cuff,sign})
  }
  dress.ball('gold',-.137,.2,.151,.038,.038,.02)
  dress.ball('light',-.137,.2,.166,.014)
  dress.ball('skin',0,.314,0,.084,.119,.095)
  dress.ball('silk',0,.27,.00,.191,.062,.163,[0,0,.095])
  dress.ball('silk',0,.304,.02,.175,.049,.146,[0,0,-.129])
  dress.make(lap)
  const feet=group(edie,.024,.26,.334)
  const shoes=[]
  for(const sign of [-1,1]){
    const foot=new Sculpture()
    const x=0
    foot.rod('skin',[x,0,0],[x-.037,-.193,.026*sign],.068,.038)
    foot.ball('coal',x-.038,-.206,.042+.026*sign,.061,.046,.115,[.07,-.29,0])
    foot.box('ebony',x-.032,-.228,-.019+.026*sign,.08,.058,.078,.01)
    foot.ball('gold',x-.054,-.172,.076+.026*sign,.019,.012,.012)
    shoes.push(foot.make(feet,sign*.084,0,0))
  }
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
  return {edie,lap,head,feet,tail,blink,mouth,folding,hem,arms,shoes}
}

function cabin(parent){
  const b=new Sculpture()
  b.box('wine',0,0,-.462,1.48,1.53,.15,.06)
  b.box('wood',0,-.015,-.367,1.32,1.342,.078,.016)
  for(let n=-4;n<=4;n++){
    b.box(n%2?'#703326':'#87432b',.134*n,0,-.318,.126,1.31,.04,.01)
  }
  const gates=[]
  for(const sign of [-1,1]){
    b.box('red',sign*.703,0,.016,.157,1.493,1.018,.077)
    b.box('brass',sign*.608,.0,-.12,.026,1.282,.697,.013)
    b.box('lacquer',sign*.689,.007,.46,.178,1.493,.244,.068)
    b.box('gold',sign*.614,.004,.581,.028,1.323,.034,.014)
    b.box('brass',sign*.758,.001,.543,.03,1.31,.025,.011)
    b.cyl('gold',sign*.793,.056,.035,.183,.183,.124,[0,0,PI/2])
    b.cyl('bronze',sign*.865,.056,.035,.139,.139,.049,[0,0,PI/2])
    const gate=group(parent,sign*.609,0,.551)
    const baffle=new Sculpture()
    for(let i=0;i<6;i++){
      const y=-.623+i*.208
      for(let j=0;j<3;j++){
        const x=-sign*.185*j
        baffle.rod('gold',[x,y,0],[x-sign*.185,y+.211,0],.009,.012,7)
        baffle.rod('brass',[x-sign*.185,y,.004],[x,y+.211,.004],.012,.009,7)
        baffle.disc('lightGold',x-sign*.092,y+.104,.014,.017,.009,8)
      }
    }
    baffle.make(gate)
    const grip=new Sculpture().box('lightGold',0,0,0,.018,1.285,.026,.006)
      .rod('gold',[0,-.11,.044],[0,.104,.044],.022).make(parent,sign*.48,0,.551)
    gates.push({gate,grip,sign})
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
  // A covered lower semicircle leaves a dial above the crown.
  const face=new Sculpture()
  face.disc('bronze',0,0,0,.368,.127,40)
  face.disc('light',0,0,.082,.316,.036,40)
  face.ring('gold',0,0,.096,.332,.031,undefined,38)
  for(let i=-4;i<=4;i++){
    const a=i*.341
    face.rod('brass',[.231*Math.sin(a),.231*Math.cos(a),.107],[.298*Math.sin(a),.298*Math.cos(a),.107],i%2?.008:.013)
  }
  face.ball('brass',0,0,.134,.052)
  // Flatten the hidden half so the dial never intrudes into the cabin.
  for(let i=1;i<face.positions.length;i+=3)face.positions[i]=Math.max(-.043,face.positions[i])
  face.make(parent,0,.94,.365)
  b.box('gold',0,.88,.085,1.15,.092,.88,.033)
  b.box('plum',0,.784,.661,.048,.063,.021,.01)
  // The first day's dent, complete with a tiny crossed brass repair.
  b.ball('wine',-.697,-.422,.576,.065,.106,.021,[0,0,-.32],14)
  b.ball('red',-.707,-.423,.591,.052,.078,.012,[0,0,-.41],12)
  for(const s of [-1,1])b.rod('brass',[-.747,-.433+s*.029,.601],[-.653,-.42-s*.029,.603],.006)
  b.box('bronze',.451,.006,.319,.143,.371,.081,.03)
  b.box('brass',.451,.008,.349,.122,.349,.042,.016)
  b.disc('plum',.451,-.075,.391,.052,.023,15)
  b.disc('ebony',.451,.088,.391,.056,.022,15)
  b.disc('gold',.451,.088,.404,.041,.012,15)
  b.disc('orange',.451,-.075,.406,.042,.012,15)
  b.make(parent)
  const two=new Sculpture().disc('light',.451,-.075,.415,.044,.009,16).make(parent)
  const flash=glow(parent,'#ffc743',.37,.451,-.075,.452,.54)
  const needle=new Sculpture().rod('wine',[0,0,0],[0,.242,0],.019,.008)
    .shape('bronze',[[0,.29],[-.037,.195],[.037,.195]],.008).make(parent,0,.94,.481)
  glow(parent,'#ffb342',1.03,0,.985,.49,.35)
  glow(parent,'#ffb452',1.24,0,.556,.169,.39)
  return {needle,gates,two,flash}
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
  const {needle,gates,two,flash}=cabin(root)
  const person=buildEdie(root)
  const arms=[bellows(world,-1),bellows(world,1)]
  let bump=0,bounce=0,breathe=0
  function update(sim,plates,dt,time,options){
    const {s,radius:R}=sim
    const {motion=1,talking=false,title=false,outro=0,berth=s.x}=options
    const intro=title?1:options.intro??1
    const theta=berth/R,si=Math.sin(theta),co=Math.cos(theta)
    const radial=vec(si,0,co)
    const across=vec(co,0,-si)
    const idle=title?Math.sin(time*1.4)*.085:0
    root.position.copy(radial).multiplyScalar(R+.34)
    root.position.y=s.y+idle+.07
    root.rotation.set(title?-.053:0,theta+(title?.056+.048*Math.sin(time*.71):0),title?.145+idle*.421:s.roll*.85,'YXZ')
    if(options.cut)bump=bounce=0
    bump*=Math.exp(-dt*11)
    bounce=damp(bounce,bump,22,dt)
    root.scale.set(1+.09*bounce,1-.15*bounce,1)
    breathe+=dt*motion
    const {edie,lap,head,feet,tail,blink,mouth,folding,hem,shoes}=person
    const smooth=(a,b,x=intro)=>{const v=clamp((x-a)/(b-a),0,1);return v*v*(3-2*v)}
    const walk=1-smooth(.29,.46)
    const standing=1-smooth(.433,.573)
    const step=Math.sin(intro*PI*18)
    const press=smooth(.566,.657)-smooth(.71,.777)
    const wave=smooth(.31,1.24,outro)-smooth(3.4,4.5,outro)
    edie.position.x=mix(-2.42,0,smooth(0,.394))
    edie.position.z=.055+(1-smooth(.308,.47))*.971
    edie.position.y=-.65+.091*Math.abs(step)*walk+.102*(smooth(.292,.35)-smooth(.38,.47))
    edie.rotation.y=walk*.926+.24*press
    lap.rotation.z=-s.roll*.52+motion*Math.sin(time*1.9)*.011-.14*press
    lap.position.y=.36+standing*.119+Math.sin(breathe*2.4)*.009+bounce*.045
    folding.position.set(-.313*standing,-.041*standing,.322*standing)
    folding.rotation.z=-standing*.06
    folding.scale.set(1-standing*.78,1-standing*.08,1)
    hem.position.z=-.22*standing
    hem.scale.set(.998,1+standing*.71,1-standing*.138)
    head.rotation.y=damp(head.rotation.y,clamp(.043*s.vx+Math.sin(time*.76)*.19+press*.53+wave*.29,-.55,.61),7,dt)
    head.rotation.x=clamp(-.012*s.vy-.08,-.22,.18)+bounce*.21+(talking?Math.sin(time*13)*.06:0)+.324*press
    head.rotation.z=clamp(-s.roll*.47-.026*s.spin,-.37,.37)+Math.sin(time*.92)*.052+wave*.173
    feet.position.z=.334-.309*standing
    feet.rotation.z=(1-standing)*Math.sin(time*2.7)*.09+.045*s.vx
    feet.rotation.x=-.18+clamp(.041*s.vy,-.68,.51)
    for(let i=0;i<2;i++){
      const {arm,cuff,sign}=person.arms[i]
      const stride=walk*sign*step
      shoes[i].rotation.x=-.73*stride
      shoes[i].position.y=Math.max(0,stride)*.064
      arm.rotation.x=.377*standing+(sign>0?-.264*stride-.31*press:0)
      arm.rotation.z=sign*(.14*standing+(sign>0?.832*press+wave*1.99:0))
      cuff.rotation.z=sign*(standing*.546+(sign>0?wave*(.636+.37*Math.sin(outro*7.81))+.13*press:0))
      cuff.rotation.y=sign*(standing*.81+(sign>0?press*.929+wave*1.56:0))
    }
    const close=smooth(.49,.59)*(.18+.088*s.charge+clamp(-s.vy*.0037,0,.08))+.77*smooth(5,5.47,outro)
    for(const {gate,grip,sign} of gates){
      gate.scale.x=Math.max(.033,close)
      grip.position.x=sign*(.609-.555*gate.scale.x)
    }
    two.visible=flash.visible=intro>.656
    blink.scale.y=motion&&time%4.28<.135?.07:1
    mouth.scale.y=talking?.4+.6*Math.abs(Math.sin(time*16)):.015
    needle.rotation.z=-clamp(1.23*s.vy/16+.22*Math.sin(time)+s.charge*.37,-1.33,1.33)
    for(let i=0;i<tail.length;i++){
      tail[i].rotation.z=(i===0?.16-.023*s.vy:-.094)+motion*Math.sin(time*5.6-i*.68)*(.14+.009*Math.abs(s.vy))
      tail[i].rotation.y=i===0?mix(-.94,2.8,walk):.28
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
        const spread=(title?(side>0?1.41:1.657):1.44)+.086*Math.sin(time*2.5+side)
        target.copy(root.localToWorld(vec(side*spread, title?(side>0?.979:-.277):.09+.102*Math.sin(time*3+side)-clamp(s.vy*.042,-.66,.58),title?(side<0?.773:.194):.14)))
        direction.copy(across).multiplyScalar(side*(title?(side<0?.324:.68):.74)).addScaledVector(radial,title?(side<0?.94:.176):.42)
        direction.y=title?(side>0?1.145:.163):-.4-clamp(s.vy*.049,-1.14,.82)
        direction.normalize()
      }
      if(options.snap){hand.snap=1;hand.last=id;hand.squash=0;hand.axis.copy(direction)}
      if(hand.last!==id){
        hand.snap=0;hand.from.copy(hand.tip);hand.last=id;hand.squash=1
      }
      hand.snap=Math.min(1,hand.snap+dt*(id<0?7.6:12.5))
      hand.squash*=Math.exp(-dt*10)
      hand.tip.copy(hand.from).lerp(target,1-(1-hand.snap)**3)
      hand.axis.lerp(direction,1-Math.exp(-dt*(id<0?15:45))).normalize()
      wrist.quaternion.setFromUnitVectors(up,hand.axis)
      const bend=(id>=0?.21+s.charge*.38:0)+.23*hand.squash
      const size=title?1.22:1
      cup.scale.set(size*(1+bend*.27),size*(1-bend),size*(1+bend*.27))
      wrist.position.copy(hand.tip).addScaledVector(hand.axis,-.433*(1-bend))
      const h=wrist.position
      const middle=elbow.position.copy(shoulder).lerp(h,.5)
      const slack=clamp(1.11-shoulder.distanceTo(h)*.22,.13,.74)
      middle.addScaledVector(across,side*slack*(id>=0?1.04:.7)).addScaledVector(radial,id>=0?.488:.145)
      middle.y-=slack*(.73+.22*side*s.roll)
      elbow.rotation.y=theta
      along(hand.upper,shoulder,middle)
      along(hand.lower,middle,h)
    }
  }
  return {root,person,arms,update,impact:n=>{bump=Math.min(1,n/17)}}
}
