import {ACT} from './sim.js'

export function createInput(canvas,view,sim,app){
  const keys=new Set(),holds=new Map(),s=sim.s
  let pointer=null,hover=-1,request=-1,edge=0,heldFor=0,dx=0,dy=1,draw=false,auto=false
  let pairOnTap=false
  let padX=0,padY=0,device=matchMedia('(pointer:coarse)').matches?'touch':'mouse',lastPad=[],activePad=-1
  const held=()=>s.left>=0||s.right>=0
  const use=type=>{
    device=type
    document.body.classList.toggle('touch',type==='touch')
    document.body.classList.toggle('mouse',type==='mouse')
  }
  use(device)
  function accept(){
    if(app.mode==='intro'){app.startNow();return false}
    if(app.mode!=='playing')return false
    if(s.stage!==0)return false
    return true
  }
  const steer=()=>Number(keys.has('ArrowRight')||keys.has('KeyD')||holds.has('east'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')||holds.has('west'))
  function direction(){
    const x=steer(),y=Number(keys.has('ArrowUp')||keys.has('KeyW'))-Number(keys.has('ArrowDown')||keys.has('KeyS'))
    if(pointer&&pointer.dragged)return
    if(device==='pad'&&Math.hypot(padX,padY)>.2){dx=padX;dy=padY}
    else if(x||y){dx=x;dy=y}
    else {dx=0;dy=1}
  }
  function beginAuto(){
    if(app.mode==='playing'&&s.stage===1){app.ring();return}
    if(auto||!accept())return
    auto=true;heldFor=0
    direction()
    pairOnTap=held()&&(s.left<0||s.right<0)&&sim.plate(Math.max(s.left,s.right)).kind===1
    if(!held())request=-2
  }
  function finish(){
    if(draw)edge|=ACT.FIRE|ACT.DRAW
    else if(pairOnTap&&sim.target(dx,dy)>=0)request=sim.target(dx,dy)
    pairOnTap=false;draw=false;auto=false;heldFor=0
  }
  function cancel(){
    draw=false;auto=false;pairOnTap=false;edge=ACT.CANCEL;request=-1;heldFor=0;pointer=null
    canvas.classList.remove('pulling')
  }
  function peel(){
    if(!accept())return
    if(draw){cancel();return}
    edge|=ACT.PEEL
  }
  function reset(){
    keys.clear();holds.clear();pairOnTap=false
    pointer=null;hover=-1;request=-1;edge=0;heldFor=0;auto=false;draw=false;dx=0;dy=1;padX=0;padY=0
    canvas.classList.remove('pulling','grip')
    document.querySelectorAll('.pad.active').forEach(b=>b.classList.remove('active'))
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  function down(e,targeted=false){
    e.preventDefault()
    use(e.pointerType==='touch'?'touch':'mouse')
    if(app.mode==='playing'&&s.stage===1&&e.button===0){
      const centre=view.point(0,sim.goal+2,-.23)
      const base=view.point(0,sim.goal+.74,-.23)
      if(Math.hypot(centre.x-e.clientX,centre.y-e.clientY)<Math.abs(base.y-centre.y))app.ring()
      return
    }
    if(!accept())return
    if(e.button===2){peel();return}
    if(e.button!==0||pointer)return
    const x=e.clientX,y=e.clientY
    pointer={id:e.pointerId,x,y,dragged:false,targeted}
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const hit=targeted?-1:view.hit(x,y,device==='touch'?1.18:1)
    if(hit>=0&&(!held()||sim.can(hit))&&s.left!==hit&&s.right!==hit)request=hit
    else if(!held())request=-2
    else if(targeted&&(s.left<0||s.right<0)&&sim.plate(Math.max(s.left,s.right)).kind===1)pairOnTap=true
    dx=0;dy=1;hover=hit
  }
  function move(e){
    if(app.mode!=='playing')return
    if(!pointer){
      if(e.pointerType!=='touch'){
        hover=view.hit(e.clientX,e.clientY)
        canvas.classList.toggle('grip',hover>=0&&sim.can(hover))
      }
      return
    }
    if(e.pointerId!==pointer.id)return
    const x=e.clientX-pointer.x,y=pointer.y-e.clientY
    const d=Math.hypot(x,y),min=device==='touch'?17:11
    if(d>min){
      pointer.dragged=true;draw=true
      dx=x/d;dy=y/d
      canvas.classList.add('pulling')
    }else if(pointer.dragged&&d<min*.68){
      draw=false;pointer.dragged=false;edge|=ACT.CANCEL
      canvas.classList.remove('pulling')
    }
  }
  function up(e){
    if(!pointer||e.pointerId!==pointer.id)return
    if(e.type==='pointercancel'){cancel();return}
    move(e)
    finish();pointer=null;hover=-1
    canvas.classList.remove('pulling')
  }
  for(const node of [canvas,document.getElementById('grab')]){
    node.addEventListener('pointerdown',e=>down(e,node!==canvas))
    node.addEventListener('pointermove',move)
    node.addEventListener('pointerup',up)
    node.addEventListener('pointercancel',up)
    node.addEventListener('lostpointercapture',e=>{if(pointer&&pointer.id===e.pointerId)cancel()})
  }
  for(const id of ['west','east','peel']){
    const b=document.getElementById(id)
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();use(e.pointerType==='touch'?'touch':'mouse');if(!accept())return
      b.setPointerCapture(e.pointerId);b.classList.add('active')
      if(id==='peel')peel()
      else holds.set(id,e.pointerId)
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>{
      b.classList.remove('active');holds.delete(id)
    })
  }
  const movements=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyX','KeyE','KeyQ','Enter','KeyP','Escape','KeyM']
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||!movements.includes(e.code))return
    const key=e.code
    use('keys')
    if(app.mode==='replay'){
      if(key==='Enter'&&document.activeElement?.tagName==='BUTTON')return
      e.preventDefault()
      if(key==='ArrowLeft'||key==='KeyA')app.jog(-1)
      else if(key==='ArrowRight'||key==='KeyD')app.jog(1)
      else if(!e.repeat){
        if(key==='KeyM')app.mute()
        if(['KeyX','Escape','KeyQ'].includes(key))app.exitReplay()
        if(['Space','KeyP','Enter'].includes(key))app.roll()
      }
      return
    }
    if(app.mode==='outro'){
      if(!e.repeat&&(key==='Escape'||key==='KeyP'))app.pause()
      return
    }
    if(app.mode!=='playing'&&app.mode!=='intro'){
      if((key==='Escape'||key==='KeyP')&&!e.repeat){e.preventDefault();app.back()}
      else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)){
        e.preventDefault();app.nav(key==='ArrowUp'||key==='ArrowLeft'?-1:1)
      }else if((key==='Enter'||key==='Space')&&(document.activeElement===document.body||document.activeElement.offsetParent===null)){
        e.preventDefault();if(!e.repeat)app.choose()
      }
      return
    }
    e.preventDefault()
    if(e.repeat)return
    keys.add(key)
    if(key==='Escape'||key==='KeyP'){app.pause();return}
    if(key==='KeyM'){app.mute();return}
    if(key==='Space'||key==='Enter'||key==='KeyE')beginAuto()
    if(key==='KeyX'||key==='KeyQ'){if(s.stage===1)app.skipTour();else peel()}
  })
  window.addEventListener('keyup',e=>{
    keys.delete(e.code)
    if(['Space','Enter','KeyE'].includes(e.code)&&auto)finish()
  })
  function poll(){
    if(!navigator.getGamepads)return
    let pads
    try{pads=navigator.getGamepads()}catch{return}
    const pad=Array.from(pads).find(p=>p&&p.connected)
    if(!pad){
      if(activePad>=0){activePad=-1;padX=padY=0;lastPad=[];if(device==='pad')app.pause()}
      return
    }
    activePad=pad.index
    const buttons=pad.buttons.map(b=>b.pressed||b.value>.54)
    const x=(+!!buttons[15])-(+!!buttons[14])||(pad.axes[0]||0)
    const y=(+!!buttons[12])-(+!!buttons[13])||-(pad.axes[1]||0)
    buttons[16]=y>.61;buttons[17]=y<-.61;buttons[18]=x<-.61;buttons[19]=x>.61
    const pressed=i=>buttons[i]&&!lastPad[i]
    if(buttons.some((v,i)=>v&&!lastPad[i])||Math.hypot(x,y)>.27)use('pad')
    padX=x;padY=y
    if(app.mode==='replay'){
      if(pressed(1)||pressed(9))app.exitReplay()
      else if(pressed(3))app.mute()
      else if(pressed(0))app.roll()
      else if(pressed(18)||pressed(19))app.jog(pressed(18)?-1:1)
    }else if(pressed(9)){if(['playing','intro','outro'].includes(app.mode))app.pause();else app.back()}
    else if(app.mode==='playing'||app.mode==='intro'){
      if(pressed(0)||pressed(7))beginAuto()
      if(auto&&!buttons[0]&&!buttons[7]&&(lastPad[0]||lastPad[7]))finish()
      if(pressed(1)||pressed(6)){if(s.stage===1)app.skipTour();else peel()}
      if(pressed(3))app.mute()
    }else{
      if(pressed(16)||pressed(18))app.nav(-1)
      if(pressed(17)||pressed(19))app.nav(1)
      if(pressed(0))app.choose()
      if(pressed(1))app.back()
    }
    lastPad=buttons
  }
  function step(){
    if(auto){
      direction()
      heldFor+=sim.dt
      if(heldFor>.115)draw=true
    }
    if(!pointer&&!auto&&!(edge&ACT.FIRE))direction()
    const pump=draw?0:device==='pad'?(Math.abs(padX)>.21?padX:0):steer()
    const result=sim.step(request,edge|(draw?ACT.DRAW:0),dx,dy,pump)
    edge=0;request=-1
    return result
  }
  return {poll,step,reset,peel,cancel,get device(){return device},get dragging(){return draw},get focus(){
    if(draw)return -1
    if(hover>=0)return hover
    if(held()&&(s.left>=0&&s.right>=0||sim.plate(Math.max(s.left,s.right)).kind!==1))return -1
    return sim.target(dx,dy)
  }}
}
