import * as T from 'three'
import {Sculpture,PI,TAU,clamp,mix,damp,vec,group,rng,lettering,glow} from './atelier.js'
import {banner,curve,enamel,flowerpot,gear,makePigeon,pointLight,rope,ropeBarrier,shadow} from './props.js'

// The parts of a display which move are tied to the same Blood clock as
// their contact points. Shelves, grips and collision stay in museum.blood.
const brassPlate=(o,name,foot,w=3.35,h=.73)=>enamel(o,name,w,h,foot,'#451920','#ffdb93')

function lobby({at,wrap,bird,animate}){
  const b=new Sculpture()
  for(const sign of [-1,1]){
    ropeBarrier(b,sign*2.12,-.78,.5,5,sign*.99)
    flowerpot(b,sign*3.35,-.78,-.78,.91)
    flowerpot(b,sign*5.93,-.78,-.45,.69)
    b.cyl('brass',sign*4.57,.39,-.23,.033,.059,2.16)
    b.cyl('bronze',sign*4.57,-.682,-.23,.141,.206,.16)
    b.box('cream',sign*7,-.58,-.34,1.42,.458,1.36)
    b.cyl('copper',sign*7,.11,-.34,.33,.52,.96)
    b.box('gold',sign*7,.57,-.34,1.17,.136,1.1)
    pointLight(at(sign*2.81,1.28,-.91),0,0,0,.71)
    banner(at(sign*5.68,5.9,-1.36),3.47,'G')
    banner(at(sign*7.84,17.86,-1.45),3.85,'↑','verdigris')
    const q=at(sign*4.57,1.43,-.21)
    q.rotation.y-=sign*.157
    enamel(q,sign<0?'GROUND':'LIFT',1.83,.91,sign<0?'You are still here':'Temporarily outside')
    const plinth=at(sign*6.97,.73,-.37)
    const model=new Sculpture()
    // A stone griffin, on closer inspection a pigeon.
    model.ball('cream',0,.47,.0,.34,.49,.32)
    model.ball('stone',0,.806,.18,.289,.281,.283)
    model.rod('gold',[0,.774,.367],[0,.75,.71],.111,.004)
    for(const d of [-1,1]){
      model.ball('bronze',d*.186,.867,.37,.055)
      for(let j=0;j<6;j++){
        const a=j*.201-.17
        model.ball(j%2?'stone':'cream',d*(.345+j*.054),.67,.0,.104,.69-j*.036,.113,[.12,0,-d*a],9)
      }
      model.rod('brass',[d*.117,.0,0],[d*.126,.252,0],.069)
    }
    model.make(plinth)
  }
  for(let i=-5;i<=5;i++)b.box('gold',i*.106,-.767,1.406,.046,.025,.354)
  wrap(b,0,0,0)
  const carpet=at(0,-.757,0)
  new Sculpture().box('wine',0,0,0,2.36,.025,4.86).box('gold',-1.065,.018,0,.037,.016,4.85).box('gold',1.065,.018,0,.037,.016,4.85).make(carpet)
  for(const x of [-3.35,3.35,-5.93,5.93])shadow(at(x,-.742,-.597),0,0,0,1.67,1.42,.5)
  const fan=at(-3.92,8.19,-1.09)
  const cage=new Sculpture().ring('bronze',0,0,0,1.82,.103).ring('gold',0,0,.083,1.726,.046).disc('slate',0,0,-.139,1.754,.096)
  for(let i=0;i<28;i++){
    const a=i*TAU/28
    cage.rod('brass',[Math.sin(a)*1.586,Math.cos(a)*1.586,.132],[Math.sin(a)*1.763,Math.cos(a)*1.763,.131],.023,.029,6)
  }
  cage.make(fan)
  const blades=new Sculpture()
  for(let i=0;i<6;i++)blades.at(0,0,0,[0,0,i*TAU/6],()=>{
    blades.ball('verdigris',0,.932,0,.371,.714,.09,[.1,.31,.281])
    blades.rod('gold',[.16,.21,.104],[-.178,1.513,.123],.036,.014,7)
  })
  blades.disc('bronze',0,0,.107,.374,.321)
  blades.disc('gold',0,0,.289,.217,.068)
  const spinner=blades.make(fan)
  animate((t,s)=>{spinner.rotation.z=-t*1.07-.073*s.y})
  brassPlate(at(-3.89,6,-1.031),'THE ORIGINAL FAN','Still here every day',3.04,.68)
  const hanging=at(.466,15.437,-1.31)
  enamel(hanging,'PLEASE DO NOT CLIMB',3.95,.89,'Unless you are the lift')
  const chains=new Sculpture()
  for(const k of [-1,1])chains.cyl('brass',1.42*k,1.115,-.081,.018,.023,1.48)
  chains.make(hanging)
  for(let i=0;i<3;i++)bird([-2,3.04,-4.26][i],[-.717,-.698,5.126][i],[.94,1.16,-1.53][i],i===0)
  bird(1.68,5.1,-1.47)
  bird(5.31,9.61,.364)
  const parcel=new Sculpture()
  for(let i=0;i<3;i++){
    parcel.at(-4.762,(i*.66)+13.01,-.56,[0,.092*i,0],()=>{
      parcel.box(i%2?'wine':'wood',0,0,0,1.663,.64,.753,.065)
      for(const k of [-1,1])parcel.box('gold',k*.474,0,0,.075,.652,.777)
      parcel.box('brass',0,.271,.391,.51,.142,.032)
      parcel.box('bronze',0,.29,.462,.316,.043,.133)
    })
  }
  wrap(parcel,0,0,-1.057)
  enamel(at(-4.726,12.32,-1.05),'LOST LUGGAGE',3.35,.714,'Found. Lost again.')
}

function stair({at,wrap,animate,bird}){
  const b=new Sculpture()
  // The embarrassingly small first stair, given a huge state ceremony.
  b.box('bronze',0,-1.126,0,5.43,.33,.845)
  b.box('gold',0,-.942,0,5.14,.116,.91)
  b.box('wine',0,-.782,.018,4.747,.229,.99,.08)
  b.box('stone',0,-.414,.03,2.149,.538,.806,.03)
  b.box('cream',0,-.12,.03,2.392,.174,.931,.042)
  for(const k of [-1,1]){
    b.cyl('gold',k*2.21,.698,-.061,.067,.079,3.19)
    b.ball('gold',k*2.21,2.309,-.061,.165)
    b.cyl('bronze',k*2.21,-.62,-.061,.15,.329,.323)
    rope(b,'wine',[k*2.21,2.17,-.049],[k*.176,1.927,-.049],.062,.44,15)
    for(let i=0;i<8;i++){
      const a=i*.093
      b.ball(i%2?'gold':'brass',k*(1.37+.48*Math.sin(a*3.6)),.065+i*.153,.054,.247,.085,.059,[0,0,k*(a+.486)],9)
    }
  }
  wrap(b,3.09,25.46,-1.424)
  const plaque=at(3.09,23.78,-.877)
  brassPlate(plaque,'THE FIRST STAIR','Please approach one at a time',4.62,.837)
  bird(3.185,25.445,-1.319,true)
  const steps=new Sculpture()
  for(let i=0;i<28;i++){
    const x=-8.58+i*.637,y=34.01+.368*i
    const z=.156*Math.sin(i*.46)
    steps.box(i%2?'stone':'sand',x,y,z,.671,.723,.49)
    steps.box('cream',x,y+.349,z,.721,.11,.584)
    steps.box('wine',x,y+.385,z+.196,.644,.077,.232)
    if(i%2===0){
      steps.cyl('brass',x,y+1.032,z-.179,.028,.042,1.39,undefined,7)
      steps.ball('gold',x,y+1.767,z-.18,.074,undefined,undefined,undefined,7)
      if(i<26)steps.rod('gold',[x,y+1.767,z-.18],[x+1.274,y+2.503,.156*Math.sin((i+2)*.46)-.18],.044)
    }
  }
  wrap(steps,0,0,-1.305)
  for(const [x,y,r,d] of [[-1.3,29.7,1.53,1],[1.698,30.99,1.23,-1],[3.56,29.16,1.28,1],[-4.3,41.69,1.725,-1],[-6.02,44.25,1.082,1]]){
    const m=gear(r,r>1.5?24:18).make(at(x,y,-1.374))
    animate((t,s)=>{m.rotation.z=(t*.462+s.y*.031)*d/r})
  }
  const bas=at(-4.589,28.966,-1.186)
  enamel(bas,'TWO STUDS',3.27,.725,'One cup on each')
  banner(at(6.472,35.57,-1.31),4.052,'1½','wine')
  banner(at(-7.85,47.45,-1.31),3.46,'1¾','verdigris')
  const arrows=at(.186,44.019,-1.195)
  enamel(arrows,'STAIRS OUT OF ORDER',4.23,.731,'Please use the lift')
}

function dinosaur({at,wrap,animate,bird,plates}){
  for(const k of [-1,1])banner(at(k*7.82,57.554,-1.33),4.5,k===1?'BC':'AD','wine')
  const fossil=new Sculpture()
  const back=t=>[7.38-12.06*t,56.64+4.79*Math.sin(t*2.34)+5.175*t,.042*Math.sin(t*5)]
  for(let j=0;j<34;j++){
    const u=j/34,r=.073+.207*Math.sin(u*PI)
    const p=back(u),q=back(u+1/34)
    fossil.rod('bone',p,q,r,r,9)
    fossil.ball('cream',...p,r*1.22,r*.86,r*.932,undefined,8)
    fossil.rod('bone',p,[p[0]+.08,p[1]+r*2.47,p[2]],r*.486,.031,7)
    if(j>5&&j<24){
      const size=Math.sin((j-5)*PI/19)*1.37+.16
      const a=[p[0]+.15*size,p[1]-size*.698,p[2]+.337],d=[p[0]-.28*size,p[1]-size*1.44,p[2]+.32],c=[p[0]-.56*size,p[1]-size*1.779,p[2]]
      fossil.rod('bone',p,a,.078,.09,8)
      fossil.rod('cream',a,d,.094,.069,8)
      fossil.rod('bone',d,c,.067,.036,8)
    }
  }
  for(const x of [1.56,3.63]){
    fossil.ball('bone',x,61.12,0,.425,.49,.24)
    fossil.rod('bone',[x,61.34,.078],[x-.779,58.69,.104],.233,.172,9)
    fossil.ball('cream',x-.779,58.69,.14,.286)
    fossil.rod('bone',[x-.779,58.69,.11],[x+.236,56.59,.077],.194,.17,9)
    fossil.ball('cream',x+.236,56.59,.111,.237)
    for(let i=0;i<3;i++)fossil.rod('bone',[x+.26,56.59,.125],[x-.51+i*.194,56.24,.18*i],.115,.032,7)
  }
  fossil.rod('bone',[-1.75,62.74,.304],[-1.64,61.308,.46],.113,.084)
  fossil.rod('bone',[-1.64,61.308,.46],[-2.45,61.603,.451],.093,.058)
  for(const k of [-1,1])fossil.rod('cream',[-2.45,61.603,.451],[-2.821,61.589+.119*k,.46],.067,.013)
  wrap(fossil,0,0,-1.551)
  const skull=at(-4.09,65.699,-1.314)
  skull.rotation.y+=.05
  const cranium=new Sculpture()
  cranium.shape('bone',[[.35,.513],[-.154,1.39],[-1.113,1.456],[-1.63,1.02],[-2.947,.75],[-3.34,.373],[-3.232,-.03],[-1.194,-.231],[-.137,-.391],[.32,-.192]],.413,0,0,-.24,null,.062)
  cranium.ball('#291818',-.743,.648,.205,.426,.471,.083,[0,0,.312])
  cranium.ball('#3d2321',-1.863,.376,.192,.504,.244,.07,[0,0,.332])
  cranium.ball('#251722',-2.966,.401,.196,.156,.097,.064)
  cranium.ring('gold',-.743,.661,.296,.519,.038)
  rope(cranium,'gold',[-.224,.656,.299],[.02,-.456,.261],.023,.283)
  cranium.cyl('slate',-.435,1.848,0,.604,.489,.911,[0,0,-.22],22)
  cranium.cyl('ebony',-.532,1.438,0,.812,.809,.102,[0,0,-.22],22)
  cranium.cyl('wine',-.5,1.611,0,.514,.512,.161,[0,0,-.22],22)
  for(let j=0;j<11;j++){
    cranium.cyl('silk',-3.11+j*.234,-.252-j*.018,.049,.103,.007,.428+.145*Math.sin(j*4),[0,0,-.2],7)
  }
  cranium.make(skull)
  const lower=new Sculpture()
  lower.rod('bone',[.07,-.18,0],[-.819,-.734,0],.288,.272)
  lower.rod('bone',[-.74,-.727,0],[-3.17,-.649,0],.252,.143)
  lower.ball('cream',.056,-.175,0,.331,.356,.273)
  for(let j=0;j<10;j++)lower.cyl('silk',-3.071+j*.223,-.435+j*.011,0,.012,.098,.343,[0,0,-.2],7)
  const jaw=lower.make(skull)
  animate((t,s)=>{jaw.rotation.z=.396+.18*(1-Math.sin(t*1.7))+.127*Math.sin(t*4)})
  const tag=at(-.78,58.04,-1.041)
  tag.rotation.z=.165
  brassPlate(tag,'SIR REX','Please do not feed the volunteer',3.62,.741)
  const hat=at(2.58,74.68,-1.9)
  const orb=new Sculpture()
  orb.rod('brass',[0,2.53,0],[0,.651,0],.036)
  orb.ring('gold',0,0,0,.88,.046)
  orb.ball('light',0,0,0,.395,.561,.397)
  for(let k=0;k<9;k++){
    const a=k*TAU/9
    orb.rod('brass',[0,.623,0],[Math.cos(a)*1.878,-.44,Math.sin(a)*.464],.052,.08)
    orb.ball('orange',Math.cos(a)*1.878,-.31,Math.sin(a)*.464,.087,.217,.098)
    orb.ball('gold',Math.cos(a)*1.884,-.688,Math.sin(a)*.464,.078,.148,.078)
  }
  const chandelier=orb.make(hat)
  glow(hat,'#ffcb5f',3.55,0,0,.47,.6)
  animate(t=>{chandelier.rotation.z=.105*Math.sin(t*1.18)})
  for(let i=0;i<3;i++){
    const egg=new Sculpture()
    egg.ball('porcelain',0,0,0,.465,.659,.453)
    for(let n=0;n<8;n++){
      const x=.319*Math.sin(n*2.4),y=.448*Math.cos(n*3.7)
      egg.ball('brass',x,y,.41*Math.sqrt(Math.max(0,1-(x/.461)**2-(y/.65)**2)),.084,.088,.046,undefined,7)
    }
    egg.cyl('copper',0,-.582,0,.381,.331,.224)
    egg.make(at(3.596+i*1.216,52.477,-1.38))
  }
  bird(-4.6,68.27,-1.08)
  const clock=at(-4.99,73.286,-1.391)
  enamel(clock,'DANCING, 8 TO LATE',4.807,.933,'Dress code · Formal bones')
}

function cup(b,scale=1,blue=false){
  const glaze=blue?'slip':'porcelain',edge=blue?'porcelain':'slip'
  b.at(0,0,0,null,()=>{
    b.lathe(glaze,0,0,0,[[.1,0],[.283,0],[.323,.08],[.399,.145],[.516,.293],[.586,.467],[.602,.727],[.54,.742],[.519,.432],[.368,.195],[.173,.132],[0,.127]],null,18)
    b.ring('gold',0,.739,0,.583,.028,[PI/2,0,0],21)
    b.ring(edge,0,.61,0,.579,.033,[PI/2,0,0],20)
    b.ring(glaze,.626,.402,0,.249,.063,null,15)
    b.ring(edge,0,.126,0,.37,.025,[PI/2,0,0],16)
    b.cyl('bronze',0,.639,0,.539,.49,.054)
    for(let i=-2;i<=2;i++){
      const a=.564*i
      b.ball(edge,.551*Math.sin(a),.397,.544*Math.cos(a),.039,.116,.04,[0,a,.49],7)
    }
  },[scale,scale,scale])
}
function china({at,wrap,animate,bird}){
  const teapot=at(2.38,86.206,-1.111)
  const b=new Sculpture()
  b.ball('porcelain',0,.367,-.241,1.663,1.273,.68,null,25)
  b.cyl('slip',0,-.707,-.206,.833,.699,.2,null,21)
  b.ring('gold',0,-.776,-.208,.71,.048,[PI/2,0,0],28)
  b.ring('slip',1.717,.553,-.262,.89,.139,undefined,26).ring('gold',1.717,.553,-.262,.896,.066,undefined,26)
  b.rod('porcelain',[-1.206,0,-.245],[-2.153,.847,-.217],.486,.314)
  b.rod('porcelain',[-2.129,.819,-.219],[-2.704,1.632,-.139],.334,.193)
  b.rod('slip',[-2.585,1.45,-.154],[-2.742,1.678,-.129],.216,.293)
  b.rod('gold',[-2.707,1.626,-.139],[-2.74,1.682,-.128],.29,.301)
  b.ball('slip',0,.466,.436,.769,.773,.052)
  b.ring('gold',0,.474,.471,.786,.039)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    b.ball('porcelain',.33*Math.cos(a),.47+.33*Math.sin(a),.49,.253,.093,.038,[0,0,a],9)
  }
  b.cyl('slip',0,1.546,-.195,.846,.797,.177)
  b.cyl('gold',0,1.657,-.2,.852,.852,.05)
  b.make(teapot)
  const lid=new Sculpture().ball('porcelain',0,0,0,.939,.237,.642)
    .cyl('slip',0,.187,0,.108,.164,.23).ball('gold',0,.346,0,.18)
    .make(teapot,0,1.728,-.214)
  animate((t,s)=>{lid.position.y=1.744+Math.max(0,Math.sin(t*3.16))**8*.283+(s.china>=0?.101*Math.sin(t*18):0)})
  const shelf=new Sculpture()
  for(let i=0;i<3;i++){
    const y=83.873+i*7.861
    const x=i===1?3.169:i===0?-1.914:-3.21
    shelf.box('wood',x,y,0,6.569,.216,1.238)
    shelf.box('brass',x,y-.098,.619,6.601,.132,.077)
    for(let j=0;j<5;j++){
      const q=x+(j-2)*1.166
      const count=(3*j+i)%5+1
      for(let k=0;k<count;k++)shelf.at(q+.059*Math.sin(k),y+.168+k*.461,.114,[0,(k%2)*PI,.051*k],()=>cup(shelf,.768,!!(k%2)))
    }
  }
  wrap(shelf,0,0,-1.479)
  const chinaSign=at(-2.771,82.33,-1.09)
  enamel(chinaSign,'HANDLE WITH CARE',4.245,.832,'China lasts 2.8 seconds','#263959','#feeacf')
  const dish=new Sculpture()
  for(let j=0;j<15;j++){
    if(j===9||j===14||j===1||j===0)continue
    const row=Math.floor(j/5),c=j%5,r=.852+.223*Math.cos(j*31)
    dish.at((c-2)*3.27,100.76+row*2.754+.462*Math.sin(j),.036,[0,0,j*.594],()=>{
      dish.disc('porcelain',0,0,0,r,.126)
      dish.ring('gold',0,0,.073,r*.986,.033,null,20)
      dish.ring('slip',0,0,.091,r*.827,.058,null,20)
      dish.ring('slip',0,0,.083,r*.53,.03,null,16)
      for(let k=0;k<8;k++){
        const a=k*TAU/8
        dish.ball('slip',.66*r*Math.cos(a),.66*r*Math.sin(a),.081,.04,.071,.025,[0,0,a+.55],6)
      }
      dish.box('slip',0,0,.087,r*.437,r*.437,.048,0,[0,0,PI/4])
    })
  }
  wrap(dish,0,0,-1.619)
  brassPlate(at(-3.4,96.642,-.827),'NO REFUNDS','Even in the event of gravity')
  bird(2.444,88.574,-1.16,true)
}

function bureau({at,wrap,animate,bird}){
  const bundles=new Sculpture(),rand=rng(826)
  for(let i=0;i<7;i++){
    const x=-8.31+i*2.77
    const p=i%3===0?'verdigris':i%2?'wood':'slate'
    const top=117+Math.floor(rand()*6)
    bundles.box(p,x,113,0,2.73,9,.435)
    for(let y=109;y<top;y++){
      const z=.309+rand()*.087
      bundles.box('bronze',x,y,.167,2.631,.907,.224)
      bundles.box(p,x,y,z,2.478,.773,.137)
      bundles.box('brass',x,y+.124,z+.124,1.048,.278,.09)
      bundles.box('cream',x,y+.124,z+.18,.917,.151,.03)
      bundles.box('bronze',x,y-.163,z+.129,.93,.163,.19)
      bundles.box('gold',x,y-.113,z+.198,.981,.068,.113)
    }
  }
  wrap(bundles,0,0,-1.801)
  for(const [i,line] of ['1.9000','1.9900','1.9990','1.9999','1.9999½','FLOOR PENDING'].entries()){
    const x=(-1)**i*(5.1+.49*Math.sin(i)),y=122.28+i*2.737
    const g=at(x,y,-1.051)
    g.rotation.z=.13*Math.cos(i*2.2)
    enamel(g,line,3.72,.907,'PROVISIONAL MEZZANINE',i===5?'#86291f':'#103f41')
  }
  const pen=at(-2.404,125.069,-1.161)
  const pencil=new Sculpture()
  pencil.cyl('#e89021',0,0,0,.223,.223,4.188,undefined,6)
    .cyl('gold',0,2.172,0,.245,.247,.333)
    .cyl('red',0,2.5,0,.227,.227,.357)
    .cyl('sand',0,-2.369,0,.222,.06,.579,undefined,6)
    .cyl('coal',0,-2.735,0,.06,.004,.2,undefined,6)
    .make(pen)
  pen.rotation.z=-.83
  const folder=at(.37,130.717,-1.63)
  const b=new Sculpture()
  for(let j=0;j<4;j++)b.box(j%2?'silk':'cream',j*.046,0,j*.034,3.408,4.71,.028,0,[0,0,j*.031])
  for(let j=0;j<14;j++)b.box(j%2?'verdigris':'copper',-.05,.926-j*.19,.157,2.341+.271*Math.cos(j*4),.022,.016)
  b.box('bronze',0,2.307,.22,1.617,.392,.151,.054)
  b.disc('brass',0,2.602,.163,.253,.141)
  b.make(folder)
  const form=lettering(folder,0,.058,.243,3.256,4.338,null,(ctx,w,h)=>{
    ctx.fillStyle='#173844';ctx.font='700 54px Barlow';ctx.fillText('APPLICATION TO RISE',w*.5,86)
    ctx.font='500 26px DM';ctx.fillText('Form 2-B',w*.5,137)
    ctx.translate(.554*w,.655*h);ctx.rotate(-.283)
    ctx.fillStyle='#a21921';ctx.strokeStyle='#a21921';ctx.lineWidth=8;ctx.strokeRect(-173,-51,346,102)
    ctx.font='700 71px Barlow';ctx.fillText('DENIED',0,-4)
  })
  const press=at(-.923,135.387,-1.007)
  const stamp=new Sculpture()
  stamp.box('red',0,-.647,0,2.377,.224,.789,.069)
  stamp.box('wood',0,-.457,0,2.446,.237,.861,.077)
  stamp.cyl('brass',0,-.239,0,.491,.796,.307)
  stamp.cyl('wood',0,.356,0,.347,.247,1.13)
  stamp.ball('bronze',0,1.053,0,.671,.533,.54)
  stamp.make(press)
  animate(t=>{
    const k=Math.max(0,Math.sin(t*1.62))**6
    press.position.y=135.387-2.831*k;form.scale.setScalar(.985+.03*k)
  })
  bird(-.894,137.11,-1.3)
  const stack=new Sculpture()
  for(let i=0;i<22;i++){
    const x=.163*Math.sin(i*3.22),y=.134*i
    stack.box(i%2?'cream':'silk',x,y,0,2.427,.11,.711,0,[0,.061*Math.sin(i),0])
  }
  stack.make(at(6.504,125.06,-1.217))
}

function clocks({at,wrap,animate,plates}){
  for(const [id,x,y,rad] of [[27,-4.1,146.7,3.77],[30,5.2,161.7,4.01]]){
    const b=new Sculpture()
    b.disc('bronze',0,0,-.054,rad+.23,.267,60)
    b.disc('slate',0,0,.089,rad,.143,60)
    b.ring('brass',0,0,.146,rad+.095,.188,null,68)
    b.ring('gold',0,0,.208,rad-.12,.073,null,68)
    b.ring('brass',0,0,.228,rad*.779,.046,null,50)
    b.ring('bronze',0,0,.229,rad*.402,.075,null,42)
    for(let i=0;i<60;i++){
      const a=i*TAU/60,big=i%5===0
      b.at(0,0,0,[0,0,a],()=>{
        b.box(big?'light':'gold',0,rad*.887,.225,big?.11:.036,big?.476:.218,.088)
        if(big){
          b.ball('gold',0,rad*.793,.241,.061)
          b.box('brass',0,rad*.257,.247,.078,rad*.39,.067)
        }
      })
    }
    b.disc('gold',0,0,.356,.43,.338)
    b.disc('bronze',0,0,.568,.281,.248)
    b.disc('gold',0,0,.731,.148,.093,8)
    wrap(b,x,y,-1.82)
    const marks=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      const g=at(x+rad*.647*Math.sin(a),y+rad*.647*Math.cos(a),-1.536)
      lettering(g,0,0,0,1.072,.71,null,(ctx,w,h)=>{
        ctx.fillStyle='#ffe0a6';ctx.font='900 '+h*.824+'px Fraunces,serif';ctx.fillText(marks[i],w*.5,h*.445,w*.944)
      },128)
    }
    const pend=at(x,y-4.38,-1.312)
    const bob=new Sculpture()
    bob.cyl('brass',0,-1.283,0,.063,.081,2.767)
    bob.disc('bronze',0,-2.724,0,.67,.229)
    bob.disc('gold',0,-2.724,.12,.545,.09)
    bob.ring('brass',0,-2.724,.178,.41,.046)
    bob.make(pend)
    animate(t=>{pend.rotation.z=.393*Math.sin(t*2.404+.603*id)})
  }
  for(const [i,[x,y,r]] of [[3.417,147,1.384],[6.341,149.345,2.01],[3.761,151.226,1.061],[-4.61,164.81,2.87],[-7.58,161.44,1.302],[-1.647,168.745,1.916]].entries()){
    const gearMesh=gear(r,r>1.9?24:16,i%2?'brass':'gold').make(at(x,y,-1.228))
    animate(t=>{gearMesh.rotation.z=t*(i%2?-.57:.57)/r})
  }
  enamel(at(-4.297,152.546,-1.185),'LOCAL TIME',3.307,.85,'Give or take a Tuesday')
  brassPlate(at(4.997,155.546,-.947),'TAKE A HAND','Travel with the clock')
}

function kiosk({at,wrap,animate,bird}){
  const stand=new Sculpture()
  stand.box('wine',0,0,-.15,8.929,3.281,.433)
  stand.box('wood',0,.126,.109,8.245,2.518,.119)
  stand.box('slate',0,.154,.183,7.965,2.281,.111)
  for(let i=-12;i<=12;i++){
    stand.box(i%2?'red':'cream',i*.403,1.838,.272,.419,.131,1.279,0,[.281,0,0])
    stand.ball(i%2?'red':'cream',i*.403,1.567,.861,.212,.249,.052,null,8)
  }
  for(const k of [-1,1]){
    stand.box('brass',0,k*.84+.115,.556,8.013,.097,.663)
    stand.box('gold',k*4.399,.0,.054,.136,3.49,.56)
  }
  for(let j=-4;j<=4;j++){
    // The replicas come with string.
    const z=.586
    stand.box('red',j*.858,.092,z,.621,.751,.238)
    stand.box('bronze',j*.858,.092,z+.127,.458,.514,.05)
    stand.disc('gold',j*.858,.463,z,.184,.273)
    stand.rod('silk',[j*.858,.546,z],[j*.858,1.29,z],.014)
    for(const k of [-1,1]){
      stand.box('brass',j*.858+k*.186,.086,z+.165,.036,.519,.036)
      stand.ball('rubber',j*.858+k*.341,.079,z+.133,.075,.139,.08,undefined,7)
    }
  }
  wrap(stand,.561,177.829,-1.914)
  enamel(at(.561,176.578,-1.101),'LIFT SHOP',5.41,.861,'Some assembly inevitable','#7f1526')
  const card=at(6.324,180.671,-1.07)
  card.rotation.z=-.147
  enamel(card,'BUY ONE',3.09,1.227,'Get one more','#f0c370','#462422')
  const balloon=new Sculpture()
  for(const k of [-1,1])balloon.cyl('gold',k*.653,-1.635,0,.026,.026,2.403)
  balloon.ball('#994035',0,.651,0,1.863,2.287,1.687,undefined,20)
  for(let i=0;i<10;i++){
    balloon.at(0,0,0,[0,i*TAU/10,0],()=>{
      balloon.ball(i%2?'wine':'cream',0,.592,.87,.589,2.157,.859,undefined,13)
    })
  }
  balloon.cyl('gold',0,-1.39,0,.561,.504,.287)
  balloon.cyl('bronze',0,-2.903,0,.933,.753,.747,undefined,10)
  balloon.cyl('brass',0,-2.587,0,.961,.961,.128,undefined,10)
  const hot=at(-5.824,187.345,-1.829)
  const ship=balloon.make(hot)
  animate((t,s)=>{ship.position.y=.497*Math.sin(t*.97);ship.rotation.z=.103*Math.sin(t*.7)})
  const pack=new Sculpture(),rand=rng(334)
  for(let i=0;i<12;i++){
    const n=i%4,j=i>>2,w=1.26+rand()*.82,x=(n-1.5)*2.21
    pack.at(x,j*1.296,0,[.057,.195,rand()*.135-.068],()=>{
      pack.box(['verdigris','wine','wood','slate'][i%4],0,0,0,w,1.25,.831)
      pack.box('gold',0,0,0,.217,1.28,.879)
      pack.box('lightGold',0,0,0,w+.031,.135,.876)
      for(const k of [-1,1])pack.ring('brass',k*.221,.699,.15,.219,.05,[0,0,.76*k],12)
    })
  }
  wrap(pack,1.82,190.59,-1.253)
  const t=at(-1.472,196.675,-.999)
  brassPlate(t,'NO THROUGH ROAD','Exit through gift shop')
  bird(-.132,192.766,-.502,true)
}

function observatory({at,wrap,animate,bird}){
  const cage=new Sculpture()
  for(let j=-5;j<6;j++){
    const x=j*2.05
    cage.box('iron',x,0,-.012,.149,32,.186)
    cage.box('brass',x,0,.118,.041,32,.098)
    for(const k of [-12,-4,4,12]){
      cage.box('copper',x,k,.097,2.095,.227,.311)
      cage.disc('gold',x,k,.276,.125,.067,8)
      if(j<5)cage.rod('iron',[x,k,.021],[x+2.05,k+4,.021],.058,.061,6)
    }
  }
  for(const y of [-16,16])for(let j=-5;j<=5;j++){
    cage.box('bronze',j*2.05,y,.036,2.096,.284,.49)
    cage.box('brass',j*2.05,y,.305,2.096,.102,.117)
    cage.disc('gold',j*2.05,y,.348,.13,.114,7)
  }
  wrap(cage,0,214.483,-2.173)
  const zodiac=at(4.213,205.689,-1.788)
  const sphere=group(zodiac)
  const orb=new Sculpture()
  orb.ball('verdigris',0,0,0,.927,.927,.927,null,20)
  orb.ring('gold',0,0,0,2.532,.067,undefined,56)
  orb.ring('brass',0,0,0,1.814,.073,[1.14,.438,0],46)
  orb.ring('gold',0,0,0,1.343,.046,[.263,-.626,0],40)
  orb.ring('gold',0,0,0,1.031,.043,[1.419,.36,0],36)
  orb.rod('gold',[-.997,-2.407,0],[.997,2.407,0],.036)
  for(let i=0;i<30;i++)orb.at(0,0,0,[0,0,TAU*i/30],()=>orb.box('gold',0,2.378,0,.036,i%5===0?.261:.145,.063))
  orb.ball('orange',1.367,1.023,.489,.23)
  orb.ball('light',-1.94,-1.617,0,.443)
  orb.make(sphere)
  glow(sphere,'#ffda85',2.62,-1.94,-1.617,.454,.74)
  animate(t=>{sphere.rotation.z=-.17*t})
  const lunar=at(-2.632,213.957,-1.479)
  enamel(lunar,'MIND THE GAP',4.511,.768,'Approx. 213 metres','#11233b')
  const telescope=at(-2.07,222.217,-1.836)
  const scope=new Sculpture()
  for(const k of [-1,1])scope.rod('brass',[0,0,0],[k*1.551,-2.83,0],.172,.08)
  scope.rod('brass',[0,0,.079],[.12,-2.937,.785],.142,.083)
  scope.disc('gold',0,0,.189,.438,.395)
  scope.make(telescope)
  const tube=new Sculpture()
  tube.cyl('verdigris',0,0,0,.603,.333,5.066)
  for(const [y,r] of [[-2.47,.413],[-1.11,.466],[1.37,.594],[2.5,.68]])tube.cyl('gold',0,y,0,r,r,.194)
  tube.cyl('glass',0,2.606,0,.566,.566,.132)
  tube.cyl('iron',0,-2.817,0,.236,.168,.637)
  tube.cyl('brass',0,-3.208,0,.146,.195,.118)
  const barrel=tube.make(telescope)
  animate(t=>{barrel.rotation.z=-.989+.201*Math.sin(.72*t)})
  const note=at(4.36,227.49,-1.12)
  brassPlate(note,'THE VIEW','On loan from everywhere',3.701,.929)
  bird(-6.711,227.561,-.717,true)
}

function gallery({at,wrap,animate,bird}){
  const frame=at(-2.735,244.94,-1.447)
  const b=new Sculpture()
  b.box('wood',0,0,0,6.017,4.255,.343)
  b.box('brass',0,0,.174,5.844,4.076,.155)
  b.box('gold',0,0,.22,5.631,3.982,.147)
  b.box('bronze',0,0,.276,5.464,3.804,.083)
  for(const k of [-1,1]){
    b.box('gold',k*2.853,0,.279,.065,4.11,.076)
    b.box('gold',0,k*2.014,.279,5.756,.065,.077)
    b.rod('brass',[k*2.043,2.137,.089],[0,3.69,-.015],.028)
    b.disc('lightGold',0,3.7,.034,.107,.11)
  }
  b.make(frame)
  const tex=new T.TextureLoader().load('../assets/edith-bell.webp')
  tex.colorSpace=T.SRGBColorSpace
  const pic=new T.Mesh(new T.PlaneGeometry(5.291,3.54),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
  pic.position.z=.321;frame.add(pic)
  brassPlate(at(-2.735,242.213,-.982),'E. BELL & CO.','Lift operators  ·  43 years',4.11,.785)
  const arch=new Sculpture()
  for(let i=-5;i<=5;i++){
    const h=5.25-(Math.abs(i)*.232)
    arch.box('slate',i*1.725,h*.5,0,1.732,h,.413)
    arch.box('brass',i*1.725,h*.5,.234,.056,h,.153)
    arch.box('gold',i*1.725,h,.199,1.738,.076,.313)
    arch.ball('gold',i*1.725,h+.082,.1,.131)
  }
  wrap(arch,0,256.573,-2.001)
  for(const k of [-1,1]){
    banner(at(k*4.962,261.11,-1.516),3.507,'2')
    pointLight(at(k*3.051,259.128,-.96),0,0,0,.77)
    const topiary=new Sculpture()
    flowerpot(topiary,0,-.757,0,.93)
    topiary.make(at(k*5.43,258,-.346))
  }
  const box=at(5.72,252.073,-1.338)
  const pole=new Sculpture().cyl('copper',0,0,0,.101,.151,6.201)
  pole.ball('gold',0,3.196,0,.224)
  pole.make(box)
  banner(at(6.79,254.457,-1.228),3.872,'Ⅱ','wine')
  const memorial=at(-.018,253.848,-1.088)
  enamel(memorial,'THE FINAL EXHIBIT',4.03,.841,'Currently in transit')
  bird(3.67,257.223,.324,true)
  bird(-3.41,257.223,.392)
}

const rooms=[lobby,stair,dinosaur,china,bureau,clocks,kiosk,observatory,gallery]
const floors=[0,21,49,80,110,141,170,201,234,270]
export function makeExhibits(parent,sim,plates){
  const R=sim.radius,sections=[]
  function make(index){
    const g=group(parent),ticks=[]
    const at=(x,y,off=0)=>{
      const a=x/R,r=R+off
      const node=group(g,r*Math.sin(a),y,r*Math.cos(a))
      node.rotation.y=a
      return node
    }
    const wrap=(b,x,y,off)=>curve(b,R,off).make(at(x,y,off))
    function bird(x,y,off,cap=false){
      const stand=at(x,y,off),p=makePigeon(stand,cap?.984:.816,cap)
      const shade=shadow(stand,0,.012,0,.946,.792,.39)
      let lift=0,until=0
      const phase=(x+12.122)*2.64
      ticks.push((t,s,dt)=>{
        const dx=x-s.x,dy=y-s.y
        if(Math.abs(dx)<1.624&&Math.abs(dy)<1.814&&(Math.abs(s.vy)>4.68||s.charge>.5))until=t+2.16
        const fly=t<until
        lift=clamp(lift+dt*(fly?2.22:-1.68),0,1)
        const d=Math.sign(x||1)
        p.g.rotation.y=d*-.81+Math.sin(t*1.59+phase)*.432+d*lift*2.1
        p.g.position.x=lift*d*4.381
        p.g.position.y=lift*(2.71+Math.sin(phase+t*2.4)*.341)
        p.g.position.z=lift*.565
        shade.visible=lift<.16
        p.pose(t+phase,lift>.01||(s.stage===2&&y>257))
      })
    }
    rooms[index]({at,wrap,bird,animate:fn=>ticks.push(fn),plates})
    return {g,ticks}
  }
  function update(t,s,dt){
    for(let i=0;i<rooms.length;i++){
      const visible=s.y>floors[i]-23&&s.y<floors[i+1]+23
      if(!sections[i]&&visible)sections[i]=make(i)
      if(!sections[i])continue
      const {g,ticks}=sections[i]
      g.visible=visible
      if(visible)for(const fn of ticks)fn(t,s,dt)
    }
  }
  return {update}
}
