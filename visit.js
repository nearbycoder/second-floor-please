// The foyer needs no game download. Film, gallery and audio are user operated.
const $=id=>document.getElementById(id)
const directory=document.querySelector('.directory')
const shown=()=>directory.getAttribute('aria-expanded')==='true'
const menu=open=>directory.setAttribute('aria-expanded',String(open))
directory.addEventListener('click',()=>menu(!shown()))
document.addEventListener('click',e=>{if(!directory.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&shown()){menu(false);directory.focus()}
})
document.querySelector('.mast').addEventListener('focusout',e=>{
  if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))menu(false)
})

const tabs=[...document.querySelectorAll('[role=tab]')]
function activate(selected){
  for(const button of tabs){
    const active=button===selected
    button.tabIndex=active?0:-1
    button.setAttribute('aria-selected',String(active))
    $(button.getAttribute('aria-controls')).hidden=!active
  }
}
tabs.forEach((button,i)=>{
  button.onclick=()=>activate(button)
  button.onkeydown=e=>{
    const offset={ArrowRight:1,ArrowLeft:-1,Home:-i,End:tabs.length-i-1}[e.key]
    if(offset==null)return
    e.preventDefault()
    const next=tabs[(i+offset+tabs.length)%tabs.length]
    activate(next);next.focus()
  }
})
activate(matchMedia('(pointer:coarse)').matches?tabs[2]:tabs[0])

const movie=$('trailer'),sound=new Audio(),status=$('voice-status')
// A visible, keyboard-operable CC switch also covers mobile players that
// keep text tracks disabled until the viewer explicitly selects one.
const captions=movie.querySelector('track').track
const syncCC=()=>{
  const visible=captions.mode==='showing'
  $('cc').setAttribute('aria-pressed',String(visible))
  $('cc').textContent=visible?'Captions on':'Captions off'
}
captions.mode='showing'
$('cc').onclick=()=>{captions.mode=captions.mode==='showing'?'disabled':'showing';syncCC()}
movie.textTracks?.addEventListener('change',syncCC)
syncCC()
let lastButton=null
function stop(){
  sound.pause()
  lastButton?.setAttribute('aria-pressed','false')
  lastButton=null
  status.textContent=''
}
function listen(button){
  const toggled=lastButton===button
  stop()
  if(toggled)return
  movie.pause()
  lastButton=button
  const edie=button.dataset.audio==='edie'
  sound.src=edie?'media/edie.mp3':'media/guide.mp3'
  status.textContent=edie?'Edie says “Second floor, please.”':'The guide says “Welcome to the Museum of Upstairs.”'
  button.setAttribute('aria-pressed','true')
  sound.play().catch(()=>{
    if(lastButton===button){stop();status.textContent='Use the MP3 link to hear this recording.'}
  })
}
for(const b of document.querySelectorAll('.listen')){
  b.onclick=()=>listen(b);b.setAttribute('aria-pressed','false')
}
sound.onended=stop
movie.onplay=stop
document.querySelector('.watch').addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  if(location.hash!=='#film')history.pushState(null,'','#film')
  movie.scrollIntoView({block:'center'})
  movie.focus({preventScroll:true})
  if(movie.ended)movie.currentTime=0
  movie.play().catch(()=>{/* Browser controls remain available. */})
})

const notices=[
  ['1¼','Quarter landing','Your lift is being brought round to the front.'],
  ['1½','Halfway up','The lift has asked for directions.'],
  ['1½','Halfway up, again','It was given two sets.'],
  ['1¾','Tea interval','Your lift has stopped for a biscuit.'],
  ['1⅞','Almost there','The second floor is being lowered to meet you.'],
  ['2','Second floor','The button has arrived. The lift is still outside.'],
  ['G','Ground floor','Thank you for travelling with the button.']
]
const tone=new Audio()
let presses=0
$('call').onclick=()=>{
  const [floor,place,line]=notices[presses++%notices.length]
  $('floor').textContent=floor;$('stop').textContent=place;$('reply').textContent=line
  if(movie.paused&&sound.paused){
    tone.src='media/foley/'+(floor==='2'?'bell':floor==='G'?'pop':'click')+'.mp3'
    tone.volume=.46
    tone.play().catch(()=>{})
  }
}

const gallery=[
  ['ground',0,'Museum Forecourt','The forecourt was built on the ground for ease of access. The committee has apologised.','Edie boards the red lift between the topiary and brass rails'],
  ['stair',30,'Hall of the First Stair','At its unveiling, the Mayor put one foot on it and had to be talked down.','The lift swings over an elaborate moving staircase with brass cogs'],
  ['saurian',62,'Saurian Ballroom','The hat is a replica. The original was lost during the extinction of formal wear.','An elevator swinging under a top-hatted dinosaur skeleton'],
  ['china',97,'Department of Breakables','This display is lovingly reassembled each morning. Sometimes twice before lunch.','Fine blue porcelain and a colossal teapot share a wall with the lift'],
  ['bureau',132,'Bureau of Mezzanines','Applications to become a floor must be submitted in triplicate. On the second floor.','A red rubber stamp denies a giant application to become a floor'],
  ['clock',153,'Department of Punctuality','The hands can carry a small lift. They cannot, at present, agree on a time.','Clock hands carry brass grips above the city'],
  ['shop',185,'Gift Shop Bypass','Please leave by the gift shop. If travelling at speed, please leave the gift shop.','A striped awning, tiny souvenir lifts and a large balloon'],
  ['shaft',207,'The Open Shaft','The empty space in this exhibit is original. Please leave it as you found it.','The wall falls away to reveal the shaft and an evening sky']
]
let selected=2
const pair=n=>String(n).padStart(2,'0')
function show(delta){
  selected=(selected+delta+gallery.length)%gallery.length
  const [id,m,name,label,alt]=gallery[selected]
  $('number').textContent=pair(selected+1)+' of 08   ◆   '+m+' m'
  $('room').textContent=name
  $('plaque').textContent=label
  $('still').alt=alt
  $('still').src=$('fullStill').href='media/stills/'+id+'.webp'
}
$('previous').onclick=()=>show(-1)
$('next').onclick=()=>show(1)
$('exhibits').addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(e.key==='ArrowLeft'?-1:1)}
})
let drag=null,swiped=false
const frame=$('fullStill')
frame.addEventListener('pointerdown',e=>{
  swiped=false
  if(e.pointerType==='touch')drag=[e.clientX,e.clientY]
})
frame.addEventListener('pointercancel',()=>{drag=null})
frame.addEventListener('pointerup',e=>{
  if(!drag)return
  const dx=e.clientX-drag[0]
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(e.clientY-drag[1])){
    swiped=true
    show(dx<0?1:-1)
  }
  drag=null
})
frame.addEventListener('click',e=>{if(swiped&&e.detail){e.preventDefault();swiped=false}})

async function printReceipt(){
  const page=document.createElement('canvas')
  page.width=880;page.height=404
  const pen=page.getContext('2d')
  const clerk=$('porter').querySelector('img')
  await Promise.all([document.fonts.ready,clerk.decode()])
  const ink='#14393b',red='#94291f',paper='#ffedc6'
  pen.fillStyle=paper;pen.fillRect(0,0,880,404)
  pen.lineWidth=5;pen.strokeStyle=ink;pen.strokeRect(12,12,856,380)
  pen.lineWidth=2;pen.strokeRect(20,20,840,364)
  pen.fillStyle=ink
  pen.font='700 30px Barlow';pen.fillText('MUSEUM OF UPSTAIRS     •     LOST PROPERTY',47,73)
  pen.fillRect(47,96,524,2)
  pen.fillStyle=red;pen.font='900 66px Fraunces';pen.fillText('One cable',45,181)
  pen.fillStyle=ink;pen.font='500 30px DM';pen.fillText('Condition     •     Two pieces',47,241)
  pen.fillText('Finder             •     Pigeon',47,286)
  pen.fillStyle=red;pen.font='700 25px Barlow';pen.fillText('REDEEM ON FLOOR 2     /     RECEIPT No. 1931',47,353)
  pen.setLineDash([9,7]);pen.beginPath();pen.moveTo(596,20);pen.lineTo(596,384);pen.stroke()
  pen.drawImage(clerk,607,61,245,245)
  pen.fillStyle=ink;pen.font='700 28px Barlow';pen.fillText('CLAIM STUB',663,348)
  $('receipt').href=$('claim').src=page.toDataURL()
}
$('porter').onclick=async()=>{
  if(!$('claim').src)await printReceipt()
  $('lost').showModal()
}
$('lost').onclick=e=>{
  const box=$('lost').getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)$('lost').close()
}
