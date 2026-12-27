import {porcelain} from './porcelain.js'
import {airship} from './airship.js'
import {makeLens} from './lens.js'
import * as T from 'three'
import {Sculpture,PI,TAU,clamp,damp,mix,vec,rng,group,studio,compactModels} from './atelier.js'
import {makeCab} from './cab.js'
import {buildMuseum} from './museum.js'
import {opening} from './tableau.js'
import {EVENT} from './sim.js'

function city(scene){
  const rand=rng(114), town=group(scene)
  for(let layer=0;layer<3;layer++){
    const b=new Sculpture()
    for(let i=0;i<84;i++){
      const a=i*TAU/84, r=49+layer*25+rand()*12, height=4+rand()**3*24+layer*4,w=2.4+rand()*3.1
      const color=['#404c59','#275463','#6b6561','#876658'][Math.floor(rand()*4)]
      b.at(Math.sin(a)*r,-21,Math.cos(a)*r,[0,a,0],()=>{
        b.box(color,0,height/2-15,0,w,height+30,w)
        b.box('#42505b',0,height,0,w*1.09,.58,w*1.09)
        b.box(color,0,height+.85,0,w*.69,1.85,w*.69)
        if(i%4===1){
          b.cyl('verdigris',0,height+3.131,0,.137,w*.39,3.36,undefined,6)
          b.cyl('brass',0,height+5.71,0,.061,.123,2.19,undefined,6)
        }else if(i%5===0){
          b.ball('copper',0,height+1.29,0,w*.353,w*.408,w*.353,null,10)
        }
        if(layer===0){
          for(let row=0;row<4;row++)for(let col=-1;col<=1;col++){
            b.box(rand()>.7?'orange':'glass',col*w*.255,height-1.5-row*1.6,-w*.5,w*.137,.74,.06)
          }
        }
      })
    }
    b.make(town,0,0,0,false)
  }
  return town
}
function haze(scene){
  const uniforms={mood:{value:0},wind:{value:0},high:{value:new T.Color('#285a70')},mid:{value:new T.Color('#6eb4c5')},low:{value:new T.Color('#ffd4a2')},sun:{value:vec(-.64,.12,-.81).normalize()}}
  const sky=new T.Mesh(new T.SphereGeometry(152,36,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform vec3 high;uniform vec3 low;uniform vec3 mid;uniform vec3 sun;varying vec3 vD;
    uniform float mood; uniform float wind;
    float hash(vec2 p){
      vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 a=floor(p),f=fract(p);
      vec2 u=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.,1.)),u.x),u.y);
    }
    void main(){
      vec3 v=normalize(vD);
      float y=smoothstep(-.44,.56,v.y);
      vec2 p=vec2(atan(v.x,-v.z),v.y);
      float field=noise(p*vec2(6.56,21.)+wind);
      float vapor=field*.5+noise(p*vec2(14.,39.)+wind)*.314+noise(p*vec2(28.,73.))*.186;
      vec3 c=mix(mix(low,mid,smoothstep(.071,.648,y)),high,smoothstep(.517,1.,y));
      vec3 streak=mix(vec3(1.,.48,.203),vec3(.395,.227,.475),mood);
      c+=streak*(.069+.166*smoothstep(.34,.86,vapor))*(1.-smoothstep(.24,.57,abs(v.y+.09)+.205));
      c+=vec3(.273,.134,.062)*pow(max(0.,1.-abs(v.y+.122)*4.),2.);
      vec2 fieldUV=p*62.;
      float light=hash(floor(fieldUV));
      float stars=smoothstep(.951,.991,light)*(1.-smoothstep(.011,.092,length(fract(fieldUV)-.5)));
      c+=vec3(1.5,1.414,1.296)*mood*stars*smoothstep(-.1,.3,v.y);
      float s=max(dot(v,sun),0.);
      c+=vec3(1.,.58,.255)*(pow(s,18.)*.44+pow(s,120.)*.48+smoothstep(.998,.9986,s)*1.4);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=-10;scene.add(sky)
  const clouds=group(scene),rand=rng(9393),b=new Sculpture()
  for(let i=0;i<53;i++){
    const a=TAU*i/53,r=71+rand()*28
    b.at(Math.sin(a)*r,(rand()-.5)*61+(i%4)*21-5,Math.cos(a)*r,[0,a,0],()=>{
      for(let j=-2;j<3;j++){
        const sz=3.02+rand()*5.77
        b.ball('silk',j*3.579,rand()*.85+sz*.233,0,sz*.91,sz*(.32+rand()*.18),sz*.617,undefined,12)
      }
    })
  }
  const cloud=b.make(clouds,0,0,0,false)
  cloud.material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;varying float d;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        n=normalize(normalMatrix*normal);d=-mv.z;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec3 n; varying float d; uniform float mood;
      void main(){
        float lit=smoothstep(-.78,.89,n.y-.23*n.x);
        vec3 dawn=mix(vec3(.836,.338,.169),vec3(1.43,.979,.634),lit);
        vec3 night=mix(vec3(.083,.067,.186),vec3(.679,.314,.348),lit);
        vec3 col=mix(dawn,night,mood);
        gl_FragColor=vec4(col,.62*smoothstep(.033,.399,n.z)*(1.-smoothstep(57.,118.,d)));
        #include <colorspace_fragment>
      }`
  })
  cloud.renderOrder=-8
  return {sky,uniforms,clouds}
}
function confetti(scene){
  const capacity=128,particles=[],dummy=new T.Object3D(),rand=rng(8117)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(.148,.075,.009),new T.MeshBasicMaterial(),capacity)
  mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
  const palette=['#ffd278','#ec4934','#ffdcaa','#f9f6d1','#59dac6'].map(c=>new T.Color(c))
  for(let i=0;i<capacity;i++)mesh.setColorAt(i,palette[i%palette.length])
  return {
    puff(o,n,boost=0){
      for(let i=0;i<n;i++){
        if(particles.length===capacity)particles.shift()
        particles.push({p:o.clone(),v:vec((rand()-.5)*5,rand()*4+boost,(rand()-.5)*4),life:1+rand(),spin:(rand()-.5)*11})
      }
    },
    tick(dt){
      let n=0
      for(let i=particles.length-1;i>=0;i--){
        const q=particles[i]
        q.life-=dt
        if(q.life<0){particles.splice(i,1);continue}
        q.v.y-=6*dt;q.p.addScaledVector(q.v,dt)
        dummy.position.copy(q.p)
        dummy.rotation.set(q.life*q.spin,q.spin*3,q.life*6)
        dummy.scale.setScalar(Math.min(1,q.life*3))
        dummy.updateMatrix();mesh.setMatrixAt(n++,dummy.matrix)
      }
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true
    }
  }
}
export function createView(canvas,overlay,sim,small=false){
  compactModels(small)
  const renderer=new T.WebGLRenderer({canvas,antialias:!small||devicePixelRatio<1.5,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.82
  renderer.shadowMap.enabled=!small
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.1,220)
  const lens=makeLens(renderer,camera,small)
  let draws=0,triangles=0
  const ui=overlay.getContext('2d')
  const sun=new T.DirectionalLight('#ffda9c',3.24)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{near:1,far:48,left:-12,right:12,top:13,bottom:-13})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.00012;sun.shadow.normalBias=.028;sun.shadow.radius=2.2
  const rim=new T.DirectionalLight('#ffcb80',2.75)
  const fill=new T.HemisphereLight('#b5dcff','#b18078',.93)
  scene.add(sun,sun.target,rim,rim.target,fill)
  scene.fog=new T.Fog('#ffbe92',21,109)
  studio(scene)
  const {sky,clouds,uniforms}=haze(scene)
  const town=city(scene),facade=group(scene),museum=buildMuseum(facade,sim),cab=makeCab(scene)
  const entrance=opening(scene,sim.radius),ship=airship(scene)
  const china=porcelain(scene),fx=confetti(scene),plates=museum.plates
  const {radius:R,s}=sim
  const marker=vec()
  let width=0,height=0,dpr=1,portrait=false
  let cx=0,cy=2.2,span=11,shake=0,clock=0,ratio=1,initial=true
  let wasTitle=false,lastIntro=1,arrival=0
  let quality=1,renderMode='auto',simple=false,costly=0,lastFrame=0,still=false
  const base=new T.Color('#f4aa80'),twilight=new T.Color('#925f76'),day=new T.Color('#19647e'),evening=new T.Color('#333253')
  function resize(){
    const rect=canvas.getBoundingClientRect()
    width=Math.max(1,Math.floor(rect.width));height=Math.max(1,Math.floor(rect.height));ratio=width/height
    dpr=Math.min(2,devicePixelRatio||1)
    portrait=ratio<.91
    renderer.setPixelRatio(Math.min(dpr,Math.sqrt((small?1050000:2440000)/(width*height)))*quality)
    renderer.setSize(width,height,false)
    overlay.width=width*dpr;overlay.height=height*dpr
    ui.setTransform(dpr,0,0,dpr,0,0)
    camera.aspect=ratio;camera.updateProjectionMatrix()
    if(!simple)lens?.resize()
    initial=true
  }
  function qualityMode(value){
    const economise=value==='simple'||(value==='auto'&&costly>=65)
    renderMode=value
    if(economise===simple)return
    simple=economise
    quality=simple?(small?.735:.765):1
    renderer.shadowMap.enabled=!simple&&!small
    resize()
  }
  resize()
  const point=(x,y,z=-.46)=>{
    const a=x/R
    marker.set(Math.sin(a)*(R+z),y,Math.cos(a)*(R+z)).project(camera)
    return {x:(marker.x*.5+.5)*width,y:(.5-marker.y*.5)*height}
  }
  const hit=(x,y,range=1)=>{
    let best=-1,d=Infinity
    for(const p of plates){
      if(!p.holder.visible||!p.screen)continue
      const dist=Math.hypot(x-p.screen.x,y-p.screen.y)
      if(dist<Math.max(32,p.pixels*1.39)*range&&dist<d){d=dist;best=p.id}
    }
    return best
  }
  const activate=(flags)=>{
    if(flags&EVENT.LAND){shake=Math.min(1,s.impact/20);cab.impact(s.impact);fx.puff(cab.root.position,Math.ceil(s.impact*.94),.4)}
    if(flags&EVENT.CRASH){china.scatter(plates[s.broken].holder);shake=.43}
    if(flags&EVENT.LAUNCH)fx.puff(cab.root.position,5,-1)
    if(flags&EVENT.SAVE){fx.puff(cab.root.position,12);shake=.59}
    if(flags&EVENT.DING)fx.puff(cab.root.position,114,4)
  }
  function frame(dt,opts){
    const {motion=1,title=false,intro=1,focus=-1}=opts
    const cine=title||intro<1
    const moving=opts.playing||cine
    const wall=performance.now(),delta=(wall-lastFrame)*.001
    lastFrame=wall
    if(renderMode==='auto'&&!simple&&moving&&Math.abs(delta-dt)<.02){
      costly=clamp(costly+(dt>.037?1:-.71),0,65)
      if(costly>=65)qualityMode('auto')
    }
    if(!moving&&still&&!initial&&!opts.snap&&!opts.cut)return
    still=!moving
    const dtScene=moving?dt:0
    clock+=dtScene*motion
    if(wasTitle!==title||(intro>=1&&lastIntro<.78))initial=true
    lastIntro=intro
    wasTitle=title
    facade.visible=!title
    entrance.update(title,intro,clock)
    if(opts.cut)arrival=s.stage?1:0
    else if(s.stage)arrival=Math.min(1,arrival+dtScene*.56)
    else arrival=0
    // A shallow groove in the roof carries the car beneath its own plaque.
    const berth=s.x*(1-arrival*arrival*(3-2*arrival))
    const lead=motion*.14
    const fall=clamp((-s.vy-4)/13,0,1)
    let next,dist=1e6
    for(const p of plates){
      const dy=p.y-s.y,dx=p.x-s.x
      // The last thirteen plates are side catches. A nearer rescue stud
      // should not swing a narrow portrait camera away from the main route.
      const cost=dy+.35*Math.abs(dx)+(p.kind===1?1.1:0)+(p.id>=48?5.7:0)
      if(dy>2.1&&!isHeld(p.id)&&cost<dist&&p.id!==s.broken){dist=cost;next=p}
    }
    function isHeld(id){return s.left===id||s.right===id}
    const h=Math.max(10.85,(portrait?8.9:9.74)/ratio)
    const framing=clamp(s.charge*3,0,1)
    let targetSpan=h+(1.35*framing+1.73*fall)*Math.min(1,ratio)
    let x=s.x+clamp(s.vx*lead,-1.38,1.38)
    let y=s.y+2.13+framing*.91+Math.min(1,h*.053)*2*clamp(s.vy/15,-1,.64)-fall*3.85
    if(next&&!fall){
      const dx=next.x-s.x,dy=next.y-s.y
      const held=s.left>=0||s.right>=0
      const narrow=clamp((1.48-ratio)/.63,0,1)
      const attention=held?1:.61
      x+=clamp(dx,-10.3,10.3)*mix(.172,.454,narrow)*attention
      if(s.y>2)y+=clamp((dy-6.4)*.32,0,.91)
      if(held&&dy<12){
        targetSpan=Math.max(targetSpan,(1.105*Math.abs(dx)+1.873)/ratio,1.312*dy+.912)
        y=Math.max(y,s.y+dy*.347)
      }
    }
    if(s.stage){
      x=berth*.82
      y=s.y+.998
      targetSpan=Math.max(7.06,6.948/ratio)
    }
    if(title){
      const tall=ratio<=1
      targetSpan=tall?Math.max(6.12,4.95/ratio):Math.max(4.001,8.06/ratio)
      x=tall?-.118:-targetSpan*ratio*(height<591?.239:.216)
      y=tall?-targetSpan*.245:.167
    }else if(cine){
      const k=clamp((intro-.72)/.27,0,1)
      const u=k*k*(3-2*k)
      targetSpan=mix(Math.max(3.531,5.723/ratio),targetSpan,u)
      x=mix(-1.056*(1-clamp((intro-.12)/.42,0,1)),x,u)
      y=mix(.201,y,u)
    }
    if(opts.cut){
      fx.tick(3);china.tick(3);shake=0;cab.impact(0)
    }
    const snap=initial||opts.snap||opts.cut
    if(snap){cx=x;cy=y;span=targetSpan;initial=false}
    cx=damp(cx,x,7.3,dtScene);cy=damp(cy,y,8.5,dtScene);span=damp(span,targetSpan,5.9,dtScene)
    const a=cx/R,r=span/(2*Math.tan(camera.fov*PI/360))
    const side=vec(Math.cos(a),0,-Math.sin(a)),out=vec(Math.sin(a),0,Math.cos(a))
    const aim=out.clone().multiplyScalar(R+.32)
    aim.y=cy
    camera.position.copy(aim).addScaledVector(out,r)
    camera.position.y+=r*(title?.108:.078)
    shake*=Math.exp(-dtScene*8)
    camera.position.addScaledVector(side,motion*shake*Math.sin(clock*65)*.157)
    camera.position.y+=motion*shake*Math.sin(clock*93)*.117
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    sky.position.copy(camera.position)
    town.position.y=title?-3:Math.min(s.y*.79,80)
    town.visible=s.y<135
    clouds.position.y=s.y*.715-12
    clouds.rotation.y=clock*.0011
    const dusk=clamp((s.y-74)/134,0,1)
    uniforms.wind.value=clock*.039
    uniforms.mood.value=dusk
    ship(clock,s.y,!title)
    sun.intensity=3.24-1.26*dusk
    rim.intensity=2.75+.92*dusk
    fill.intensity=.94-.162*dusk
    uniforms.mid.value.lerpColors(day,evening,dusk)
    uniforms.high.value.set('#104b65').lerp(new T.Color('#101932'),dusk)
    uniforms.low.value.lerpColors(base,twilight,dusk)
    scene.fog.color.lerpColors(base,twilight,dusk)
    sun.target.position.copy(aim)
    sun.position.copy(aim).addScaledVector(side,-10).addScaledVector(out,8)
    sun.position.y+=9.5
    rim.target.position.copy(aim)
    rim.position.copy(aim).addScaledVector(side,8).addScaledVector(out,-5)
    rim.position.y+=4
    if(!title)museum.update(clock,focus,motion,berth,dtScene,arrival,opts.outro||0)
    cab.update(sim,plates,dtScene,clock,{...opts,berth,snap})
    fx.tick(dtScene)
    china.tick(dtScene)
    if(lens&&!simple)({draws,triangles}=lens.render(scene))
    else{
      renderer.render(scene,camera)
      draws=renderer.info.render.calls;triangles=renderer.info.render.triangles
    }
    ui.clearRect(0,0,width,height)
    if(title)return
    for(const p of plates){
      if(!p.holder.visible)continue
      p.screen=point(p.x,p.y)
      p.pixels=Math.abs(p.screen.y-point(p.x,p.y+p.r).y)
    }
    if(cine||s.stage)return
    const body=point(s.x,s.y,.97)
    ui.save()
    ui.lineWidth=2
    ui.shadowColor='#001921cc';ui.shadowBlur=4;ui.shadowOffsetY=1.8
    const suggested=opts.tips===false?-1:sim.hint()
    if(s.charge>0){
      for(let j=1;j<=17;j++){
        const [px,py]=sim.predict(j*.052),pos=point(px,py,.52)
        if(Math.abs(px)>sim.edge||py<0)break
        ui.globalAlpha=clamp((18-j)/10,.24,1)
        ui.fillStyle=s.charge>=1?'#aeffe0':'#fff5d1'
        ui.beginPath();ui.arc(pos.x,pos.y,clamp(4.8-j*.147,1.5,5),0,TAU);ui.lineWidth=3;ui.strokeStyle='#002e36';ui.stroke();ui.fill()
      }
      ui.globalAlpha=1
      const w=clamp(1.42*height/span,51,114),y=body.y,powerX=body.x+(body.x>width*.68?-1:1)*height/span*1.118
      ui.lineCap='round'
      ui.beginPath();ui.moveTo(powerX,y+w*.5);ui.lineTo(powerX,y-w*.5)
      ui.lineWidth=10;ui.strokeStyle='#122e33';ui.stroke()
      ui.beginPath();ui.moveTo(powerX,y+w*.5);ui.lineTo(powerX,y+w*.5-s.charge*w)
      ui.lineWidth=5;ui.strokeStyle=s.charge>=1?'#7affcd':'#ffc061';ui.stroke()
    }
    for(const p of plates){
      if(!p.holder.visible||!p.screen)continue
      const {x,y}=p.screen
      if(p.id===s.china){
        ui.strokeStyle='#ff553d';ui.lineWidth=5
        ui.beginPath();ui.arc(x,y,p.pixels*1.14,-PI/2,-PI/2+clamp(s.crack/2.8,0,1)*TAU);ui.stroke()
      }
      if((p.id===focus||p.id===s.pending||p.id===suggested)&&!isHeld(p.id)){
        const hint=p.id===suggested
        const a=p.pixels+(hint?7:9)
        ui.strokeStyle=hint?'#82ffce':sim.can(p.id)?'#f8ffdf':'#ffbe69';ui.lineWidth=3
        for(const k of [-1,1])for(const q of [-1,1]){
          ui.beginPath();ui.moveTo(x+(a-9)*k,y+a*q);ui.lineTo(x+a*k,y+a*q);ui.lineTo(x+a*k,y+(a-9)*q)
          ui.save();ui.lineWidth=6;ui.strokeStyle='#102936';ui.stroke();ui.restore();ui.stroke()
        }
      }
    }
    if(s.falling&&motion&&fall>.3){
      ui.strokeStyle='#ffeac5'
      ui.lineWidth=1.6
      for(let i=0;i<34;i++){
        const x=(.018+.295*((i*2.674)%1))*width
        const px=i%2?x:width-x
        const y=(1.15-((s.time*(.951+(i*.384)%1)+i*.8342)%1.34))*height
        ui.globalAlpha=.4*fall*(.33+.67*Math.sin(i*2.12)**2)
        ui.beginPath();ui.moveTo(px,y);ui.lineTo(px,y+height*(.032+.096*((i*.915)%1)));ui.stroke()
      }
    }
    ui.restore()
  }
  return {resize,hit,frame,activate,point,plates,cab,scene,camera,renderer,
    qualityMode,
    stats(){return {span,cx,cy,draws,triangles,simple}}}
}
