import {EVENT} from './sim.js'
import {spoken} from './spoken.js'

// Every source is a local recording. Web Audio supplies gain, pitch, pan
// and scheduling. No speech synthesis or third-party audio service at runtime.
const effects=['grip','grip2','flex','peel','pop','pop2','bell','gate','click','tick','thud','windup','cup','clang','smash','rush','wind']
const halls=[
  ['welcome','ribbon','gotarms'],
  ['stairs','stair'],
  ['bones','teeth','arms'],
  ['china','tea'],
  ['bureau','years','passenger','bureau2'],
  ['time','time2'],
  ['tuesday','shop'],
  ['shaft','view'],
  ['missing']
]
const score=['overture','balance','updraft']
const memories=new Set(['years','passenger','tuesday','tuesday2','husband'])
const set=(node,value,t=.07)=>{
  if(node)node.gain.setTargetAtTime(value,node.context.currentTime,t)
}
export function makeSound(prefs,caption){
  let ctx,main,music,foley,voices,wind,rush,musicPlayer
  let playback=false
  let track=-1,halt=true,muted=false,ending=false,epoch=0,prime=false
  let queue=[],current=null,heard=new Set(),zone=-1,gap=0,quiet=0,age=0,lastChat=-100
  let wasDrawing=false,fallCue=false,postAt=0,breakAt=-100,lastActivity=0,pending=null
  const samples=new Map()
  const activeFX=new Set()
  function gain(to,value=1){
    const g=ctx.createGain()
    g.gain.value=value;g.connect(to)
    return g
  }
  function load(key){
    if(!ctx)return Promise.resolve(null)
    if(!samples.has(key)){
      const task=fetch('../media/'+key+'.mp3').then(r=>{
        if(!r.ok)throw Error(r.statusText)
        return r.arrayBuffer()
      }).then(a=>ctx.decodeAudioData(a)).catch(()=>null)
      samples.set(key,task)
      if(key.startsWith('tour/')&&samples.size>effects.length+14){
        const first=[...samples.keys()].find(k=>k.startsWith('tour/'))
        if(first)samples.delete(first)
      }
    }
    return samples.get(key)
  }
  function play(buffer,bus,volume,speed=1,pan=0,loop=false){
    if(!ctx||!buffer)return
    const source=ctx.createBufferSource()
    source.buffer=buffer;source.loop=loop;source.playbackRate.value=speed
    const g=gain(bus,volume)
    if(pan&&ctx.createStereoPanner){
      const stereo=ctx.createStereoPanner()
      stereo.pan.value=pan;source.connect(stereo);stereo.connect(g)
    }else source.connect(g)
    source.start()
    const obj={source,g}
    if(!loop){
      activeFX.add(obj)
      source.onended=()=>{g.disconnect();activeFX.delete(obj)}
    }
    return obj
  }
  function stop(obj){
    if(!obj)return
    set(obj.g,0,.026)
    try{obj.source.stop(ctx.currentTime+.12)}catch{}
  }
  function effect(id,volume=.5,rate=1,pan=0){
    if(!ctx||prefs.mute||prefs.effects===false||(halt&&!playback))return
    const generation=epoch,at=ctx.currentTime
    load('foley/'+id).then(buffer=>{
      if(generation===epoch&&(!halt||playback)&&ctx.currentTime-at<.24)play(buffer,foley,volume,rate,pan)
    })
  }
  function unlock(){
    if(prefs.mute)return
    if(!ctx){
      const Context=window.AudioContext||window.webkitAudioContext
      if(!Context)return
      try{
        ctx=new Context()
        const limit=ctx.createDynamicsCompressor()
        limit.threshold.value=-7;limit.knee.value=6;limit.ratio.value=8;limit.attack.value=.006;limit.release.value=.22
        limit.connect(ctx.destination)
        main=gain(limit,0);music=gain(main,0);foley=gain(main);voices=gain(main)
        musicPlayer=new Audio()
        musicPlayer.preload='auto'
        ctx.createMediaElementSource(musicPlayer).connect(music)
        musicPlayer.addEventListener('ended',()=>{postAt=age+7})
        musicPlayer.addEventListener('error',()=>{postAt=age+22})
      }catch{return}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    if(!prime&&!prefs.mute){
      prime=true
      for(const id of ['second','welcome','ribbon','gotarms'])load('tour/'+id)
      for(const id of effects)load('foley/'+id)
      load('foley/wind').then(buffer=>{wind=play(buffer,foley,0,1,0,true)})
      load('foley/rush').then(buffer=>{rush=play(buffer,foley,0,1,0,true)})
    }
    if(!halt&&musicPlayer?.paused&&track>=0&&!musicPlayer.ended&&!prefs.mute&&prefs.music!==false)musicPlayer.play().catch(()=>{})
  }
  function nextMusic(id){
    if(!musicPlayer||prefs.mute||prefs.music===false||halt)return
    track=id
    postAt=0
    musicPlayer.src='../media/score/'+score[track]+'.mp3'
    musicPlayer.play().catch(()=>{})
  }
  function sync(){
    muted=!!prefs.mute
    set(main,muted||(halt&&!playback)?0:.88,.035)
    set(voices,prefs.voices===false?0:1)
    set(foley,prefs.effects===false?0:.94)
    if(halt||muted||prefs.music===false)musicPlayer?.pause()
    if(!muted&&!halt){
      unlock()
      if(track<0)nextMusic(zone>=7?2:zone>=3?1:0)
    }
    if(!prefs.subtitles||halt)caption.hidden=true
  }
  function suspend(value){
    halt=value
    if(value){
      epoch++
      for(const obj of activeFX)stop(obj)
      if(current){
        queue.unshift({id:current.id,force:true})
        current=null
      }
      if(pending)queue.unshift({id:pending})
      pending=null
    }
    sync()
  }
  function reset(data){
    epoch++;halt=false;ending=false
    samples.forEach((_,k)=>{if(k.startsWith('tour/')&&!['second','welcome','ribbon','gotarms'].includes(k.slice(5)))samples.delete(k)})
    for(const obj of activeFX)stop(obj)
    musicPlayer?.pause()
    track=-1;zone=data?.zone??-1
    heard=new Set(data?.heard||[]);age=data?.age||0;lastChat=age-12
    queue=(data?.story||[]).filter(id=>Object.hasOwn(spoken,id)).map(id=>({id,force:true}))
    gap=0;fallCue=false;postAt=0;current=null;pending=null;quiet=0;lastActivity=0
    wasDrawing=false;breakAt=-100
    sync()
    if(!data){
      queue.push({id:'second',at:prefs.reduced?.12:1.42})
    }
  }
  function say(id,opts={}){
    if(!spoken[id]||heard.has(id)||queue.some(q=>q.id===id)||current?.id===id||pending===id)return
    const q={id,...opts}
    if(opts.front)queue.unshift(q)
    else queue.push(q)
    if(!prefs.mute&&prefs.voices!==false&&queue.length<5)load('tour/'+id)
  }
  function choose(ids,opts={}){
    const id=ids.find(id=>!heard.has(id)&&current?.id!==id&&!queue.some(q=>q.id===id))
    if(id)say(id,opts)
  }
  function speak(id,buffer){
    const [who,duration,line]=spoken[id]
    const sound=play(buffer,voices,who==='E'?1.01:1.09,1,who==='E'?-.08:.08)
    current={id,who,sound,left:duration+.08,line}
    heard.add(id);lastChat=age;quiet=0
    caption.replaceChildren()
    const name=document.createElement('b')
    name.textContent=who==='E'?'Edie  ·  ':'Audio tour  ·  '
    caption.append(name,document.createTextNode(line))
    caption.hidden=halt||!prefs.subtitles
  }
  function tickSpeech(dt,s){
    if(current){
      current.left-=dt
      caption.hidden=!prefs.subtitles
      if(current.left<=0){
        const previous=current.id
        current=null;caption.hidden=true
        gap=ending?.7:['ribbon','welcome','second','tuesday','tuesday2','years'].includes(previous)?.48:1.22
        if(previous==='tuesday')say('tuesday2',{front:true})
        if(previous==='tuesday2')say('husband',{front:true})
      }
    }else if(gap>0)gap-=dt
    else if(!pending&&queue.length&&age>=(queue[0].at||0)){
      // Let the fall cues take priority over a queued anecdote. Keep the
      // anecdote for the next landing. Never cut a speaking character off.
      if(s.falling&&!queue[0].expires)return
      const q=queue.shift()
      if(!q.force&&heard.has(q.id))return
      if(q.expires&&age>q.expires)return
      if(q.zone!=null&&(zone>q.zone+1||s.zone<q.zone-1))return
      if(prefs.mute||prefs.voices===false||!ctx||ctx.state!=='running'){
        speak(q.id,null);return
      }
      const generation=epoch
      pending=q.id
      const promise=load('tour/'+q.id)
      const timer=setTimeout(()=>{if(epoch===generation&&pending===q.id){pending=null;speak(q.id,null)}},1250)
      promise.then(buffer=>{
        clearTimeout(timer)
        if(epoch===generation&&pending===q.id&&!halt){pending=null;speak(q.id,buffer)}
      })
    }
  }
  function sequence(ids){
    epoch++;pending=null
    stop(current?.sound);current=null
    queue=[];gap=.28;caption.hidden=true
    for(const id of ids)say(id)
  }
  function arrive(){
    ending=true
    // Leave room for the end of the conversation on a very fast ride.
    // A Tuesday story already underway queues its next line at the front.
    queue=[];pending=null
    if(!current)gap=.28
    say('honour');say('please')
    effect('gate',.42)
  }
  function event(ev,s){
    if(halt)return
    lastActivity=age
    if(ev&EVENT.DOORS){arrive();return}
    if(ev&EVENT.DING){
      ending=true
      sequence(['lovely','ground'])
      effect('bell',.88)
      gap=1.12
      return
    }
    noises(ev,s)
    if(ev&EVENT.CRASH){
      if(age-breakAt>4)say('smash',{front:true,expires:age+6})
      breakAt=age
    }
    if(ev&EVENT.SAVE){
      if(s.last_drop>35)choose(['near','insure','spectacular','catch'],{front:true,expires:age+7})
      else if(age-lastChat>4)choose(['catch','rescue','steady'],{front:true,expires:age+5})
    }
    if(ev&EVENT.LAND&&s.impact>11&&s.last_drop>=5){
      const ids=s.ground!==0?['shelf','near']:s.last_drop>70?['bottom','spectacular','hat','breathe']:['down','again','floor','promise','request']
      if(age-lastChat>4||s.last_drop>32)choose(ids,{front:true,expires:age+7})
    }
    if(ev&EVENT.FALL)fallCue=false
  }
  function noises(ev,s){
    if(ev&EVENT.LEFT)effect('grip',.81,1.06,-.36)
    if(ev&EVENT.RIGHT)effect('grip2',.74,.93,.36)
    if(ev&EVENT.LAUNCH){
      effect('pop',.85,1.03,-.16);effect('peel',.46,1.21,.26)
    }else if(ev&(EVENT.PEEL_L|EVENT.PEEL_R))effect('pop2',.69,.93)
    if(ev&EVENT.FULL)effect('click',.58,1.15)
    if(ev&EVENT.BUMP)effect('thud',.49,1.3)
    if(ev&EVENT.CRASH)effect('smash',.68)
    if(ev&EVENT.LOOSE)effect('cup',.76,1.63)
    if(ev&EVENT.LAND){
      effect('thud',Math.min(.98,s.impact*.051),1.26-.02*s.impact)
      if(s.impact>15)effect('clang',.36,.83)
    }
    if(ev&EVENT.SAVE)effect('cup',.48,1.24)
  }
  function playbackSound(running,ev,s){
    if(running!==playback){
      playback=running
      set(main,running&&!prefs.mute?.88:0,.026)
      if(!running){epoch++;for(const obj of activeFX)stop(obj)}
    }
    if(!running)return
    if(ev)noises(ev,s)
    air(s)
  }
  function air(s){
    const speed=Math.min(1,Math.max(0,(-s.vy-7)/14))
    if(wind)set(wind.g,.049+.18*Math.min(1,s.y/210)+.23*speed,.24)
    if(rush)set(rush.g,speed*.66,.096)
  }
  function tick(dt,s){
    if(halt)return
    age+=dt;quiet+=dt
    const loading=s.charge>0
    if(loading&&!wasDrawing)effect('flex',.7)
    wasDrawing=loading
    air(s)
    if(music)set(music,(prefs.music===false?0:current?.155:ending?.28:.36),.3)
    if(postAt&&age>=postAt){
      const desired=s.y>181?2:s.y>73?1:0
      nextMusic(track===desired?(track+1)%3:desired)
    }
    if(!ending){
      if(s.zone>zone){
        zone=s.zone
        queue=queue.filter(q=>q.zone==null||q.zone===0||memories.has(q.id)||q.zone>=zone)
        for(const id of halls[zone])say(id,{zone})
      }
      if(s.falling&&!fallCue&&s.drop>12){
        if(s.apex>190&&!heard.has('far'))say('far',{front:true,expires:age+3.9})
        else if(age-lastChat>7)choose(['gravity','fast','drop','left','beyond','return'],{front:true,expires:age+4.4})
        fallCue=true
      }
      if(!s.falling&&s.vy>-5&&!current&&!pending&&!queue.length&&quiet>4){
        if(!s.catches)say('how')
        else if(s.y>=170&&s.y<234&&!heard.has('tuesday'))say('tuesday')
        else if(s.y>=104&&s.y<171&&!heard.has('years'))say('years')
        else if(s.y>=120&&s.y<178&&heard.has('years')&&!heard.has('passenger'))say('passenger')
        else if(s.y>=145&&s.y<171)say('watch')
        else if(s.y>16&&s.y<48)say('stool')
        else if(s.y>0&&s.y<40)say('dent')
        if(age-lastActivity>24&&quiet>20)choose(['breathe','request'])
      }
    }
    tickSpeech(dt,s)
  }
  return {unlock,sync,reset,event,tick,suspend,effect,arrive,playbackSound,
    skipTour(){sequence([])},
    data(){
      const story=[current?.id,pending,...queue.filter(q=>!q.expires).map(q=>q.id)].filter(Boolean)
      return {zone,age,heard:[...heard].filter(id=>!story.includes(id)),story}
    },
    get talking(){return current?.who==='E'},
    get ready(){return !current&&!pending&&!queue.length},
    get line(){return current?.id},
    get running(){return ctx?.state==='running'}
  }
}
