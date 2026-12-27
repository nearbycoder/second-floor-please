import {makeLift,EVENT,ACT,ZONES} from './sim.js'
import {createView} from './view.js'
import {createInput} from './input.js'

const $=id=>document.getElementById(id)
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
const storage={
  read(k,def){try{return JSON.parse(localStorage.getItem('sfp.1.'+k))??def}catch{return def}},
  write(k,v){try{localStorage.setItem('sfp.1.'+k,JSON.stringify(v));return true}catch{return false}},
  drop(k){try{localStorage.removeItem('sfp.1.'+k)}catch{}}
}
const showClock=time=>Math.floor(time/60)+':'+(Math.floor(time)%60).toString().padStart(2,'0')+'.'+Math.floor(time%1*10)
const metre=y=>Math.floor(y)+' m'
const prefs=storage.read('options',{mute:false,subtitles:true,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,tips:true,timer:false})
const app={mode:'loading'}
const booth=window.parent!==window&&new URLSearchParams(location.search).get('booth')==='1'
let sim,view,inputs,dialogBack=null
let elapsed=0,prev=0,stepper=0,intro=0,lastSave=0,lastSend=0,time=0,incidentUntil=0
let nowSaving=true,selected=-1,saveData=storage.read('ride',null)
const phone=()=>matchMedia('(pointer:coarse)').matches
function save(){
  if(app.mode!=='playing'||sim.s.stage===2)return
  saveData={bytes:sim.snapshot(),y:sim.s.y,express:sim.s.express}
  nowSaving=storage.write('ride',saveData)
  lastSave=time
}
function options(){storage.write('options',prefs);reflectSound()}
function reflectSound(){
  $('mute').setAttribute('aria-label',prefs.mute?'Turn sound on':'Mute sound')
  $('waves').setAttribute('d',prefs.mute?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m2-11q7 7 0 14')
}
function send(){
  if(!booth||!sim)return
  const {s}=sim
  const mode=['title','playing','won'].includes(app.mode)?app.mode:app.mode==='intro'?'playing':'paused'
  window.parent.postMessage({type:'sfp:lift',v:1,mode,height:s.y,peak:s.peak,goal:sim.goal,worst:s.worst,falls:s.falls,zone:ZONES[s.stage?9:s.zone]},location.origin)
  lastSend=time
}
function mode(value){
  if(app.mode==='playing')save()
  app.mode=value
  $('loading').hidden=value!=='loading'
  $('start').hidden=value!=='title'
  $('hud').hidden=value!=='playing'
  $('cover').hidden=!['menu','paused','won'].includes(value)
  $('caption').hidden=true
  selected=-1
  document.activeElement?.blur?.()
  inputs?.reset()
  stepper=0
  send()
}
function iconMenu(){
  const group=$(app.mode==='title'?'start':'choices')
  return [...group.querySelectorAll('button,a')].filter(e=>!e.hidden&&e.offsetParent!==null)
}
app.nav=delta=>{
  const list=iconMenu()
  if(!list.length)return
  const i=list.indexOf(document.activeElement)
  selected=i<0?(delta===1?0:list.length-1):(i+delta+list.length)%list.length
  for(const b of list)b.classList.remove('padFocus')
  list[selected].classList.add('padFocus')
  list[selected].focus()
}
app.choose=()=>{
  const list=iconMenu()
  if(!list.length)return
  const button=list.includes(document.activeElement)?document.activeElement:list[0]
  button.click()
}
app.back=()=>{if(app.mode==='paused')resume();else if(app.mode==='menu'||app.mode==='won')dialogBack?.()}
app.mute=()=>{prefs.mute=!prefs.mute;options()}
function panel(title,copy,buttons,onBack,type='menu'){
  mode(type)
  text('heading',title)
  $('details').innerHTML=copy
  $('choices').replaceChildren()
  for(const [label,action,style] of buttons){
    const button=document.createElement('button')
    button.className=style||'alt';button.textContent=label
    button.onclick=action;$('choices').append(button)
  }
  dialogBack=onBack
  $('panel').scrollTop=0
  if(inputs?.device==='pad')app.nav(1)
}
function settings(back){
  const toggle=(prop,label)=>[label+'  ·  '+(prefs[prop]?'On':'Off'),()=>{
    prefs[prop]=!prefs[prop];options()
    settings(back);const choice=$('choices').children[['mute','subtitles','reduced','tips','timer'].indexOf(prop)]
    choice?.focus()
  }]
  panel('Options','',[
    toggle('mute','Mute all'),toggle('subtitles','Subtitles'),toggle('reduced','Reduced motion'),toggle('tips','Hints'),toggle('timer','Show timer'),
    ['Back',back,'primary']
  ],back)
}
function guide(back){
  panel('Going up','<p><b>Tap a glowing plate</b> to stick. Drag anywhere toward the next plate. Hold for a full bar, then release to fly. Tap another plate to catch it.</p><p><b>Two dots</b> let both cups grip. One dot gives a shorter throw. Grab two nearby singles for full power. Cracked china lasts 2.8 seconds.</p><p><b>Keys</b> · Tap Space to grab, hold Space and aim with arrows or WASD, release to throw. X peels one cup. Esc pauses.</p><p><b>Gamepad</b> · A or RT grips and throws. Aim with the left stick. B or LT peels. Start pauses.</p><p><b>Touch</b> · Tap and drag on the scene, or drag from Grip. Arrows swing and steer. Mouse users can right-click to peel.</p>',[['All aboard',back,'primary']],back)
}
function title(){
  sim.init(false)
  intro=0
  mode('title')
  $('go').innerHTML=saveData?'Resume · '+metre(saveData.y)+' ↑':'Going up <span>↑</span>'
  $('new').hidden=!saveData
  $('express').hidden=!!saveData
  dialogBack=null
  if(inputs.device==='pad')app.nav(1)
}
function announce(value,duration=1.62){text('incident',value);incidentUntil=time+duration}
function fresh(express=false){
  storage.drop('ride');saveData=null
  sim.init(express);intro=0;elapsed=0
  if(prefs.reduced)app.startNow()
  else mode('intro')
}
function confirmRide(express,back){
  if(!saveData&&!express){fresh();return}
  panel(express?'Express service':'Return to ground?',(express?'<p>All recovery balconies have been withdrawn. First floor or second. No stops in between.</p>':'')+(saveData?'<p>This replaces the ride at <b>'+metre(saveData.y)+'</b>. Your records stay.</p>':''),[['Cancel',back],['Start '+(express?'Express':'again'),()=>fresh(express),'primary']],back)
}
app.startNow=()=>{
  intro=1
  mode('playing')
  text('incident','')
  hud()
}
function resume(){
  app.startNow()
  if(sim.s.charge>0)sim.step(-1,ACT.CANCEL)
}
function start(){
  if(saveData&&sim.restore(saveData.bytes)){resume();return}
  fresh()
}
app.pause=()=>{
  if(app.mode==='intro')app.startNow()
  if(app.mode!=='playing')return
  save()
  pauseMenu()
}
function pauseMenu(){
  panel('Intermission','<p><b>'+metre(sim.s.y)+'</b> · '+ZONES[sim.s.zone]+'<br>'+ (nowSaving?'Saved at this position.':'Storage is unavailable on this browser.')+'</p>',[
    ['Resume',resume,'primary'],['How to play',()=>guide(pauseMenu)],['Options',()=>settings(pauseMenu)],['Restart ride',()=>confirmRide(!!sim.s.express,pauseMenu)],['Title menu',title]
  ],resume,'paused')
}
function finish(){
  const {s}=sim
  storage.drop('ride');saveData=null
  panel('Second floor','<p>“Thank you, dear. I’ll walk down.”</p><p><b>'+showClock(s.clock)+'</b> · '+s.jumps+' launches · '+s.falls+' falls<br>Longest fall '+metre(s.worst)+' · '+s.saves+' dramatic saves</p>',[['Ride again',()=>fresh(false),'primary'],['Express service',()=>confirmRide(true,finish)],['Title menu',title]],title,'won')
}
function help(){
  const s=sim.s
  if(!prefs.tips||s.stage)return ''
  const keys=inputs.device==='keys',pad=inputs.device==='pad',button=keys?'Space':pad?'A':''
  const attached=s.left>=0||s.right>=0
  if(s.china>=0)return 'Porcelain!  '+Math.max(0,s.crack).toFixed(1)+' s before it breaks'
  if(attached&&sim.plate(Math.max(s.left,s.right)).kind===1&&s.left!==s.right&&!(s.left>=0&&s.right>=0))return 'One dot, shorter throw. Pair two studs for full power.'
  if(s.jumps>=3)return ''
  if(s.charge>.02)return s.charge>=1?'Release to fly!':'Hold for a full bar'
  if(attached)return button?'Hold '+button+' and aim with '+(keys?'arrows':'the stick')+'. Release to fly.':'Drag toward the next plate. Hold, then release.'
  if(s.jumps>0&&s.ground<0)return button?'Tap '+button+' to catch!':'Tap a glowing plate to catch!'
  return button?'Tap '+button+' to stick to the glowing plate.':'Tap the glowing plate to stick.'
}
function hud(){
  const {s}=sim
  $('altitude').innerHTML=Math.floor(s.y)+' <small>m</small>'
  text('peak',metre(s.peak));text('drop',metre(s.worst))
  text('name',ZONES[s.stage?9:s.zone])
  text('runTime',prefs.timer||s.express?(s.express?'EXPRESS  ·  ':'')+showClock(s.clock):'')
  $('ring').hidden=s.stage!==1
  text('tip',help())
  if(time>incidentUntil)text('incident','')
}
function events(ev){
  const s=sim.s
  if(!prefs.reduced)view.activate(ev)
  if(ev&EVENT.SAVE)announce('Saved after '+metre(s.last_drop)+'!')
  else if(ev&EVENT.LAND&&s.last_drop>=5)announce(metre(s.last_drop)+' down')
  else if(ev&EVENT.MISS&&s.left<0&&s.right<0)announce('Out of reach',.75)
  else if(ev&EVENT.CRASH)announce('Fine china. Briefly.')
  if(ev&EVENT.DING)finish()
}
function render(stamp){
  const dt=Math.min(.1,(stamp-prev)*.001||.016)
  prev=stamp;time+=dt
  inputs.poll()
  if(app.mode==='intro'){
    intro=Math.min(1,intro+dt*.49)
    if(intro>=1)app.startNow()
  }
  if(app.mode==='playing'){
    stepper+=dt
    while(stepper>=sim.dt&&app.mode==='playing'){
      const ev=inputs.step()
      stepper-=sim.dt
      if(ev)events(ev)
    }
    elapsed+=dt
    if(app.mode==='playing'){
      hud()
      if(time-lastSave>1)save()
    }
  }
  if(time-lastSend>=.1)send()
  view.frame(dt,{playing:app.mode==='playing',motion:prefs.reduced?0:1,title:app.mode==='title'||(app.mode==='menu'&&intro===0),intro,focus:inputs.focus})
  requestAnimationFrame(render)
}
async function boot(){
  const [,engine]=await Promise.all([Promise.all(['900 32px Fraunces','700 24px Barlow','500 16px DM'].map(font=>document.fonts.load(font))),makeLift()])
  sim=engine
  view=createView($('world'),$('draw'),sim,phone())
  inputs=createInput($('world'),view,sim,app)
  $('go').onclick=start
  $('guide').onclick=()=>guide(title)
  $('new').onclick=()=>confirmRide(false,title)
  $('express').onclick=()=>confirmRide(true,title)
  $('settings').onclick=()=>settings(title)
  $('pause').onclick=app.pause
  $('mute').onclick=app.mute
  $('ring').onclick=()=>events(sim.step(-1,ACT.RING))
  window.addEventListener('resize',view.resize)
  window.addEventListener('blur',app.pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)app.pause()})
  window.addEventListener('pagehide',save)
  reflectSound()
  title()
  if(location.hostname==='localhost'||location.hostname==='127.0.0.1')window.__museum={sim,view,app,inputs}
  requestAnimationFrame(render)
}
boot().catch(err=>{
  console.error(err)
  text('progress','The lift couldn’t start. Check that WebGL 2 and WebAssembly are enabled, then reload.')
  $('back').hidden=false
})
