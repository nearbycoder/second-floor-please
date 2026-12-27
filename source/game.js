import {incidentReel} from './reel.js'
import {logbook,metre,showClock,printTicket} from './records.js'
import {makeSound} from './sound.js'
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
const book=logbook(storage)
const prefs={picture:'auto',mute:false,music:true,voices:true,effects:true,subtitles:true,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,tips:true,timer:false,...storage.read('options',{})}
const app={mode:'loading'}
const booth=window.parent!==window&&new URLSearchParams(location.search).get('booth')==='1'
let reel,replayBack,cut=false
let sim,view,inputs,sound,dialogBack=null,outro=0,finale=0
let prev=0,stepper=0,intro=0,lastSave=0,lastSend=0,time=0,incidentUntil=0
let nowSaving=true,selected=-1,saveData=storage.read('ride',null)
const phone=()=>matchMedia('(pointer:coarse)').matches
function save(){
  if(app.mode!=='playing'||sim.s.stage===2)return
  saveData={bytes:sim.snapshot(),y:sim.s.y,express:sim.s.express,tour:sound.data()}
  nowSaving=storage.write('ride',saveData)
  book.update(sim.s)
  lastSave=time
}
function options(){storage.write('options',prefs);reflectSound();sound.sync()}
function reflectSound(){
  $('mute').setAttribute('aria-label',prefs.mute?'Turn sound on':'Mute sound')
  $('waves').setAttribute('d',prefs.mute?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m2-11q7 7 0 14')
}
function send(){
  if(!booth||!sim)return
  const {s}=sim
  const mode=app.mode==='outro'?'won':['title','playing','won'].includes(app.mode)?app.mode:app.mode==='intro'?'playing':'paused'
  window.parent.postMessage({type:'sfp:lift',v:1,mode,height:s.y,peak:s.peak,goal:sim.goal,worst:s.worst,falls:s.falls,zone:ZONES[s.stage?9:s.zone]},location.origin)
  lastSend=time
}
function mode(value){
  if(app.mode==='playing')save()
  const stopped=!['playing','intro','outro'].includes(value)
  app.mode=value
  sound?.suspend(stopped)
  $('loading').hidden=value!=='loading'
  $('start').hidden=value!=='title'
  $('hud').hidden=value!=='playing'
  $('replay').hidden=value!=='replay'
  $('cover').hidden=!['menu','paused','won'].includes(value)
  if(stopped)$('caption').hidden=true
  selected=-1
  for(const node of document.querySelectorAll('.padFocus'))node.classList.remove('padFocus')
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
  const panel=$('panel')
  if(app.mode==='menu'&&list.length===1&&panel.scrollHeight>panel.clientHeight+2){
    const y=panel.scrollTop
    if((delta<0&&y>0)||(delta>0&&y+panel.clientHeight<panel.scrollHeight-1)){
      panel.scrollTop+=Math.round(panel.clientHeight*.67)*delta
      return
    }
  }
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
  $('panel').dataset.view=type
  $('details').innerHTML=copy
  $('choices').replaceChildren()
  for(const [label,action,style] of buttons){
    const button=document.createElement('button')
    button.className=style||'alt';button.textContent=label
    button.onclick=action;$('choices').append(button)
  }
  dialogBack=onBack
  $('panel').scrollTop=0
  $('panel').classList.toggle('options',title==='Options')
  if(inputs?.device==='pad'&&buttons.length>1)app.nav(1)
}
function settings(back){
  const select=i=>{
    settings(back)
    for(const b of $('choices').children)b.classList.remove('padFocus')
    const node=$('choices').children[i]
    node?.focus()
    if(inputs.device==='pad')node?.classList.add('padFocus')
  }
  const picture=['Picture · '+({auto:'Auto',rich:'Full',simple:'Light'}[prefs.picture]||'Auto'),()=>{
    prefs.picture=({auto:'simple',simple:'rich',rich:'auto'})[prefs.picture]||'auto'
    options();view.qualityMode(prefs.picture);select(8)
  }]
  const toggle=(prop,label)=>[label+'  ·  '+(prefs[prop]?'On':'Off'),()=>{
    prefs[prop]=!prefs[prop];options()
    select(['mute','music','voices','effects','subtitles','reduced','tips','timer'].indexOf(prop))
  }]
  panel('Options','',[
    toggle('mute','Mute all'),toggle('music','Music'),toggle('voices','Voices'),toggle('effects','Effects'),toggle('subtitles','Subtitles'),toggle('reduced','Reduced motion'),toggle('tips','Hints'),toggle('timer','Show timer'),picture,
    ['Back',back,'primary']
  ],back)
}
function guide(back){
  panel('Going up','<p><b>Tap a glowing plate</b> to stick. Drag anywhere toward the next plate. Hold for a full bar, then release to fly. Tap another plate to catch it.</p><p><b>Two dots</b> let both cups grip. One dot gives a shorter throw. Grab two nearby singles for full power. Cracked china lasts 2.8 seconds.</p><p><b>Keys</b> · Tap Space to catch. Tap again at a single stud to pair with another. Hold Space and aim with arrows or WASD, release to throw. X peels one cup. Esc pauses.</p><p><b>Gamepad</b> · A or RT grips and throws. Aim with the left stick. B or LT peels. Start pauses.</p><p><b>Touch</b> · Tap and drag on the scene, or drag from Grip. Arrows swing and steer. Mouse users can right-click to peel.</p>',[['All aboard',back,'primary']],back)
}
function title(){
  sim.init(false)
  intro=0
  mode('title')
  $('go').innerHTML=saveData?'Resume · '+metre(saveData.y)+' ↑':'Going up <span>↑</span>'
  $('new').hidden=!saveData
  $('express').hidden=false
  dialogBack=null
  if(inputs.device==='pad')app.nav(1)
}
function announce(value,duration=1.62){text('incident',value);incidentUntil=time+duration}
function fresh(express=false){
  storage.drop('ride');saveData=null
  sim.init(express);reel.reset();intro=0;finale=0;sound.reset()
  if(prefs.reduced)app.startNow()
  else mode('intro')
}
function confirmRide(express,back){
  if(!saveData&&!express){fresh();return}
  panel(express?'Express service':'Return to ground?',(express?'<p>We’ve withdrawn the recovery balconies. Ground floor to second, with nothing to break your fall. The clock starts with your first move.</p>':'')+(saveData?'<p>This replaces the ride at <b>'+metre(saveData.y)+'</b>. Your records stay.</p>':''),[['Cancel',back],['Start '+(express?'Express':'again'),()=>fresh(express),'primary']],back)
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
  if(saveData&&sim.restore(saveData.bytes)){sound.reset(saveData.tour);resume();if(sim.s.stage===1){finale=0;sound.arrive()}return}
  fresh()
}
app.pause=()=>{
  if(app.mode==='replay'){reel.pause();sound.playbackSound(false);return}
  if(app.mode==='outro'){finish();return}
  if(app.mode==='intro')app.startNow()
  if(app.mode!=='playing')return
  save()
  pauseMenu()
}
async function ticket(){
  const from=app.mode
  const button=$('choices').querySelector('.ticket')
  if(!button||button.disabled)return
  button.disabled=true;button.textContent='Printing…'
  try{
    const png=await printTicket(sim.s)
    if(app.mode!==from||!button.isConnected)return
    const url=URL.createObjectURL(png),a=document.createElement('a')
    a.href=url;a.download='second-floor-'+Math.floor(sim.s.peak)+'m.png'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    button.textContent='Save another ticket'
  }catch{button.textContent='Try ticket again'}
  finally{button.disabled=false}
}
const ticketButton=['Save ticket · PNG',ticket,'alt ticket']
function replayOption(back){
  return reel.length?[[reel.saved?'Replay '+metre(reel.drop)+' save':'Replay '+metre(reel.drop)+' fall',()=>openReplay(back),'alt replayChoice']]:[]
}
function openReplay(back){
  if(!reel.length)return
  replayBack=back
  mode('replay')
  $('filmFrame').max=reel.length-1
  text('replayLabel','Replay  ·  '+metre(reel.drop)+(reel.saved?' save':' fall'))
  reel.seek(0);cut=true;reel.play()
  if(inputs.device==='keys')$('roll').focus()
}
app.exitReplay=()=>{
  if(app.mode!=='replay')return
  reel.pause();sound.playbackSound(false)
  sim.screen.load()
  cut=true
  replayBack()
}
app.roll=()=>{
  if(reel.running)reel.pause()
  else{
    if(reel.frame===reel.length-1)cut=true
    reel.play()
  }
}
function seek(frame){
  reel.pause();reel.seek(frame)
  cut=true
  sound.playbackSound(false)
}
app.jog=direction=>seek(reel.frame+direction*30)
function film(dt){
  const playback=reel.advance(dt)
  const car=sim.screen.s
  if(!prefs.reduced&&playback.events&&!cut)view.activate(playback.events)
  sound.playbackSound(reel.running,playback.events,car)
  const button=reel.running?'Pause':reel.frame===reel.length-1?'Again':'Play'
  const pad=inputs.device==='pad'
  text('roll',button+(pad?' · A':''))
  text('return','Back'+(pad?' · B':''))
  text('replayMute',prefs.mute?'Unmute':'Mute')
  text('filmHeight',metre(car.y))
  $('filmFrame').value=reel.frame
  $('filmFrame').setAttribute('aria-valuetext',(reel.frame*sim.dt).toFixed(1)+' s, '+metre(car.y))
  view.frame(playback.dt,{playing:reel.running||playback.dt>0,cut,intro:1,motion:prefs.reduced?0:1,focus:-1,tips:false})
  cut=false
  if(time-lastSend>=.2)send()
}
function pauseMenu(){
  const {s}=sim
  const zone=ZONES[s.stage?9:s.zone]
  panel('Intermission','<p><b>'+metre(s.y)+'</b> · '+zone+'<br>'+(nowSaving?'Saved at this position.':'Storage is unavailable on this browser.')+'</p>'+book.stats(s),[
    ['Resume',resume,'primary'],...replayOption(pauseMenu),['How to play',()=>guide(pauseMenu)],['Options',()=>settings(pauseMenu)],ticketButton,['Restart ride',()=>confirmRide(!!s.express,pauseMenu)],['Title menu',title]
  ],resume,'paused')
}
function finish(){
  const {s}=sim
  storage.drop('ride');saveData=null
  panel('Second floor','<p class="quote">“Ground floor, please.”</p>'+book.stats(s),[
    ticketButton,['Ride again',()=>fresh(!!s.express),'primary'],...replayOption(finish),s.express?['All stops',()=>fresh(false)]:['Express service',()=>confirmRide(true,finish)],['Title menu',title]
  ],title,'won')
}
app.ring=()=>{
  if(app.mode==='playing'&&sim.s.stage===1&&!$('ring').hidden)events(sim.step(-1,ACT.RING))
}
app.skipTour=()=>{
  if(app.mode==='playing'&&sim.s.stage===1&&!$('skip').hidden)sound.skipTour()
}
function help(){
  const s=sim.s
  if(!prefs.tips||s.stage)return ''
  const keys=inputs.device==='keys',pad=inputs.device==='pad',button=keys?'Space':pad?'A':''
  const attached=s.left>=0||s.right>=0
  if(s.ground===0&&!attached&&sim.target()<0)return 'Steer '+(s.x>0?'left':'right')+' to reach the first plate.'
  if(s.china>=0)return 'Porcelain!  '+Math.max(0,s.crack).toFixed(1)+' s before it breaks'
  if(attached&&sim.plate(Math.max(s.left,s.right)).kind===1&&s.left!==s.right&&!(s.left>=0&&s.right>=0))return 'One dot, shorter throw. Pair two studs for full power.'
  if(s.jumps>=3)return ''
  if(s.charge>.02)return s.charge>=1?(sim.hint()>=0?'Release, then tap to catch!':'Aim toward the next plate.'):'Hold for a full bar'
  if(attached)return button?'Hold '+button+' and aim with '+(keys?'arrows':'the stick')+'. Release to fly.':'Drag toward the next plate. Hold, then release.'
  if(s.jumps>0&&s.ground<0)return button?'Tap '+button+' to catch!':'Tap a glowing plate to catch!'
  return button?'Tap '+button+' to stick to the glowing plate.':'Tap the glowing plate to stick.'
}
function hud(){
  const {s}=sim
  text('metres',Math.floor(s.y).toString())
  text('peak',metre(s.peak));text('drop',metre(s.worst))
  text('name',ZONES[s.stage?9:s.zone])
  text('runTime',prefs.timer||s.express?(s.express?'EXPRESS  ·  ':'')+showClock(s.clock):'')
  const bell=s.stage===1&&finale>.5&&(sound.ready||(!prefs.subtitles&&(prefs.mute||!prefs.voices)))
  $('ring').hidden=!bell
  $('skip').hidden=s.stage!==1||finale<.6||bell
  $('touch').hidden=s.stage!==0
  text('ring','Ring the bell'+(inputs.device==='pad'?' · A':inputs.device==='keys'?' · Space':''))
  text('skip','Skip tour'+(inputs.device==='pad'?' · B':inputs.device==='keys'?' · X':''))
  document.body.classList.toggle('ceremony',!!s.stage)
  document.body.classList.toggle('offcourse',s.ground===0&&sim.target()<0&&s.left<0&&s.right<0)
  text('tip',help())
  if(time>incidentUntil)text('incident','')
}
function events(ev){
  const s=sim.s
  sound.event(ev,s)
  if(!prefs.reduced){sim.screen.load();view.activate(ev)}
  if(ev&EVENT.SAVE)announce('Saved after '+metre(s.last_drop)+'!')
  else if(ev&EVENT.LAND&&s.last_drop>=5)announce(metre(s.last_drop)+' down')
  else if(ev&EVENT.MISS&&s.left<0&&s.right<0)announce('Out of reach',.75)
  else if(ev&EVENT.CRASH)announce('Fine china. Briefly.')
  if(ev&EVENT.DOORS){finale=0;text('incident','');save()}
  if(ev&EVENT.DING){outro=0;book.update(s);storage.drop('ride');saveData=null;mode('outro')}
}
function render(stamp){
  const dt=Math.min(.1,(stamp-prev)*.001||.016)
  prev=stamp;time+=dt
  const wasReplay=app.mode==='replay'
  inputs.poll()
  if(app.mode==='replay'){
    film(dt)
    requestAnimationFrame(render)
    return
  }
  if(wasReplay)cut=true
  if(app.mode==='intro'){
    const previous=intro
    intro=Math.min(1,intro+dt/3.4)
    if(previous<.48&&intro>=.48)sound.effect('gate',.35)
    if(previous<.658&&intro>=.658)sound.effect('click',.64)
    if(previous<.764&&intro>=.764)sound.effect('pop2',.54,.89)
    if(intro>=1)app.startNow()
  }
  if(app.mode==='playing'){
    stepper+=dt
    while(stepper>=sim.dt&&app.mode==='playing'){
      const ev=inputs.step()
      reel.record(ev)
      stepper-=sim.dt
      if(ev)events(ev)
    }
    if(sim.s.stage===1)finale+=dt
    if(app.mode==='playing'){
      hud()
      if(time-lastSave>1)save()
    }
  }
  if(app.mode==='outro'){
    if(outro<5&&outro+dt>=5)sound.effect('gate',.44,.81)
    outro+=dt
    if((outro>4.4&&sound.ready)||outro>10)finish()
  }
  sound.tick(dt,sim.s)
  if(time-lastSend>=.1)send()
  sim.screen.load()
  view.frame(dt,{cut,playing:app.mode==='playing'||app.mode==='outro',talking:sound.talking,outro:app.mode==='outro'?outro:0,motion:prefs.reduced?0:1,title:app.mode==='title'||(app.mode==='menu'&&intro===0),intro,focus:inputs.focus,tips:prefs.tips})
  cut=false
  requestAnimationFrame(render)
}
async function boot(){
  // The lift can run with system fonts when a face is missing or slow.
  const faces=['900 32px Fraunces','700 24px Barlow','500 16px DM']
  const fonts=Promise.allSettled(faces.map(font=>document.fonts?.load(font)))
  const [,engine]=await Promise.all([Promise.race([fonts,new Promise(done=>setTimeout(done,1400))]),makeLift()])
  sim=engine
  reel=incidentReel(sim)
  view=createView($('world'),$('draw'),sim.screen,phone())
  view.qualityMode(prefs.picture)
  sound=makeSound(prefs,$('caption'))
  for(const event of ['pointerdown','keydown'])window.addEventListener(event,sound.unlock,{capture:true})
  inputs=createInput($('world'),view,sim,app)
  $('go').onclick=start
  $('guide').onclick=()=>guide(title)
  $('new').onclick=()=>confirmRide(false,title)
  $('express').onclick=()=>confirmRide(true,title)
  $('settings').onclick=()=>settings(title)
  $('pause').onclick=app.pause
  $('mute').onclick=app.mute
  $('roll').onclick=app.roll
  $('return').onclick=app.exitReplay
  $('replayMute').onclick=app.mute
  $('filmFrame').oninput=e=>seek(e.currentTarget.valueAsNumber)
  for(const [button,act] of [[$('ring'),app.ring],[$('skip'),app.skipTour]]){
    // Some touch browsers suppress the compatibility click after a drag.
    // The stage and button visibility guard both actions against repetition.
    button.onclick=act
    button.addEventListener('pointerup',e=>{
      if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===button)act()
    })
  }
  window.addEventListener('resize',view.resize)
  $('world').addEventListener('webglcontextlost',e=>{
    e.preventDefault();app.pause()
    text('progress','The picture went dark. We’ll be right back.')
    $('loading').hidden=false
    $('back').hidden=false
  })
  $('world').addEventListener('webglcontextrestored',()=>{view.resize();$('loading').hidden=true})
  window.addEventListener('blur',app.pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)app.pause()})
  window.addEventListener('pagehide',save)
  reflectSound()
  title()
  if(location.hostname==='localhost'||location.hostname==='127.0.0.1')window.__museum={sim,view,app,inputs,sound}
  requestAnimationFrame(render)
}
boot().catch(err=>{
  console.error(err)
  text('progress',err.code==='NETWORK'?'The lift didn’t finish downloading. Check your connection, then try again.':'The lift couldn’t start. Check that WebGL 2 and WebAssembly are enabled, then reload.')
  $('retry').hidden=false
  $('back').hidden=false
})
