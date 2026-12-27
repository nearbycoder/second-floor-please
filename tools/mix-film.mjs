// The sound edit uses the same local takes as the ride, plus the film score.
// Run from the project root with Node 22+ and FFmpeg on PATH.
import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {spoken} from '../source/spoken.js'

const rate=48000,length=54,samples=length*rate*2
const dry=new Float32Array(samples),music=new Float32Array(samples),fx=new Float32Array(samples)
const library=new Map()
function ffmpeg(args,input){
  const r=spawnSync('ffmpeg',['-y','-v','error',...args],{maxBuffer:32*1024*1024,input})
  if(r.status!==0)throw Error(r.stderr?.toString()||r.error)
  return r.stdout
}
function file(path){
  if(!library.has(path)){
    const bytes=ffmpeg(['-i',path,'-f','f32le','-ac','2','-ar',String(rate),'-'])
    const data=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
    let sum=0
    for(const v of data)sum+=v*v
    library.set(path,{data,rms:Math.sqrt(sum/data.length)})
  }
  return library.get(path)
}
function insert(bus,path,begin,level,pan=0,tempo=1,end=length,tail=.018){
  const {data,rms}=file(path)
  const gain=10**(level/20)/rms,left=gain*Math.sqrt(1-pan),right=gain*Math.sqrt(1+pan)
  const start=Math.round(rate*begin),stop=Math.min(length*rate,Math.round(end*rate),start+Math.floor((data.length/2-1)/tempo))
  for(let i=Math.max(0,start);i<stop;i++){
    const q=(i-start)*tempo,n=Math.floor(q)*2,u=q%1
    const fade=Math.min(1,(stop-i)/(rate*tail),(i-start)/(rate*.004))
    bus[i*2]+=fade*left*(data[n]*(1-u)+data[n+2]*u)
    bus[i*2+1]+=fade*right*(data[n+1]*(1-u)+data[n+3]*u)
  }
}
const lines=[
  ['second',1.36],['ribbon',3.54],['gotarms',9.15],
  ['trailer',12.22],['trailer2',17.31],['china',22.13],['smash',26.06],
  ['far',35.8],['near',43.78],['call',47.79]
]
for(const [name,t] of lines)insert(dry,'site/media/tour/'+name+'.mp3',t,-18.2)
insert(music,'art/film-score.flac',0,-22.1,0,1,53.5,1.4)
const effect=(name,at,db=-31,pan=0,speed=1,end=length,tail=.04)=>insert(fx,'site/media/foley/'+name+'.mp3',at,db,pan,speed,end,tail)
effect('gate',-.09,-30,-.13)
effect('click',2.14,-31,.1)
effect('bell',2.23,-41,.12,1.16,4,.4)
effect('wind',2.76,-45,-.1,1,17,.5)
const scenes=[
  // Cut position, first source frame, single cup, second cup, release.
  [102,0,[0,44,92,140],[6,50,98,146],[24,68,116,164]],
  [271,213,[234,286],[239,293],[263]],
  [366,1075,[1103],[1109],[1080]],
  [405,1610,[1627],[1632],[]],
  [444,1340,[1401],[1360,1408],[1378]],
  [519,20,[41,156],[62],[24,131]],
  [662,20,[47],[],[24]],
  [900,0,[],[10],[28]]
]
for(const [cut,start,first,pairs,launch] of scenes){
  const t=n=>(cut+n-start)/30
  for(const n of first)effect('grip',t(n)-.056,-32,(n%3-1)*.2,.97+n%7*.014)
  for(const n of pairs){
    effect('grip2',t(n)-.05,-34,.14)
    effect('flex',t(n)+.035,-36,-.12,.83+(n%3)*.04)
  }
  for(const n of launch)effect(n%3===0?'pop2':'pop',t(n)-.12,cut===900?-24:-31,.03,cut===900?.9:1.04)
}
for(let i=0;i<3;i++)effect('click',12.12+i*1.3,-32,-.22,.93+i*.1)
for(let i=0;i<4;i++)effect('tick',14.76+i*.55,-36,.27,i%2?.9:1.05)
effect('windup',19.93,-31,.16,.76)
effect('cup',22.79,-30,.1,1.12)
effect('smash',25.49,-26,.05)
effect('thud',27.76,-32,-.03)
effect('click',28.81,-32,0,.8)
effect('tick',29.34,-33,0,.85)
effect('tick',29.75,-34,0,.84)
effect('wind',30.44,-34,0,1.07,42.51,.21)
effect('rush',31.39,-30,-.25,.93)
effect('rush',35.77,-33,.23,.69)
effect('grip2',42.305,-24,.11,.92)
effect('flex',42.425,-28,-.12,.71)
effect('thud',42.28,-30,0,.98)
effect('click',46.5,-29,.08)
effect('bell',51.05,-29,0,.988,54,.4)
// Ease the score under dialogue. Keep the space after the brass cutoff.
const duck=new Float32Array(rate*length).fill(1)
for(const [name,t] of lines){
  const end=t+spoken[name][1]
  for(let s=Math.floor(rate*(t-.22));s<rate*(end+.33);s++){
    const f=Math.min(1,(s/rate-t+.22)/.22,(end+.33-s/rate)/.33)
    duck[s]=Math.min(duck[s],1-(name==='far'?.62:.46)*f)
  }
}
const master=new Float32Array(samples)
for(let i=0;i<samples;i++){
  const v=.84*Math.tanh(dry[i]/.84)+fx[i]+music[i]*duck[i>>1]
  master[i]=.790*Math.tanh(v*1.24)
}
mkdirSync('build',{recursive:true})
ffmpeg(['-f','f32le','-ar',String(rate),'-ac','2','-i','-','-c:a','pcm_s24le','build/film.wav'],Buffer.from(master.buffer))

const cues=[
  [0,1.32,'[Piano and rattling doors]'],
  [1.36,3.39,'Edie: Second floor, please.'],
  [3.54,6.31,'Audio tour: This morning, the mayor\ncut the ribbon.'],
  [6.45,8.91,'Regrettably, that was the cable.'],
  [9.15,11.99,"Edie: Oh, well. We've got arms."],
  [12.22,13.46,'Audio tour: One passenger.'],
  [13.47,14.69,'Two plungers.'],
  [14.72,16.77,'Two hundred and fifty-eight metres.'],
  [17.31,18.61,'Catch a plate.'],
  [18.67,20.43,'Pull yourself together.'],
  [20.56,21.8,'And let go.\n[Rubber pops]'],
  [22.13,25.49,'And here we have\nthe permanent collection.'],
  [25.52,26.84,'[Porcelain shatters]'],
  [26.06,29.37,'And there we had\nthe permanent collection.'],
  [29.4,30.49,'[Clock ticks]'],
  [30.75,32.33,'[The plungers pop]'],
  [32.55,35.69,'[Wind whistles. The music swells.]'],
  [35.8,37.55,'Audio tour: To your left, the clock.'],
  [37.62,39.22,'To your right, the plates.'],
  [39.32,41.85,'Straight ahead, your own earlier work.'],
  [42.32,43.73,'[Rubber stretches]'],
  [43.78,46.67,'Edie: I nearly stood up.'],
  [47.79,49.21,'Audio tour: Admission is free.'],
  [49.27,50.97,'Going down is easier.'],
  [51.1,53.66,'[Lift bell rings]']
]
const words=s=>s.replace(/\[[^\]]+\]/g,'').replace(/Edie: |Audio tour: /g,'').replace(/\s+/g,' ').trim()
assert.equal(words(cues.map(c=>c[2]).join(' ')),words(lines.map(([k])=>spoken[k][2]).join(' ')))
const time=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23)
writeFileSync('site/media/trailer.vtt','WEBVTT\n\n'+cues.map(([a,b,c])=>time(a)+' --> '+time(b)+'\n'+c+'\n').join('\n'))
const descriptions=[
  [0,'Edie carries a folding stool into a red-and-brass elevator and presses 2. A pigeon in a cap watches.'],
  [3.4,'The lift sticks two orange plungers to the museum wall and flings itself upwards.'],
  [12.2,'Signs over a succession of leaps read “One passenger”, “Two plungers”, “258 metres”.'],
  [17.2,'The elevator hangs from the jaw of a dinosaur skeleton, winds up and springs clear.'],
  [22,'It grabs a porcelain plate. Cracks spread around the cup.'],
  [26,'The whole plate gives way. The lift lands back in the dinosaur exhibit.'],
  [29.39,'The title card reads “Mezzanine 1.9999. Nearly there. Please stand clear.”'],
  [30.52,'The lift launches towards the door marked 2. It overshoots the edge and falls down the outside of the building.'],
  [42.25,'One cup catches on a small brass target. The incident report reads “Saved after 240 m”.'],
  [46.7,'Second Floor, Please. Play free in your browser at nearbycoder.github.io/second-floor-please/']
]
const copy=[...cues.map(([t,,line])=>[t,line.replaceAll('\n',' ')]),...descriptions.map(([t,description])=>[t,'('+description+')'])].sort((a,b)=>a[0]-b[0])
writeFileSync('site/media/trailer.txt','SECOND FLOOR, PLEASE  /  Official gameplay trailer\n\nEnglish transcript with picture descriptions\n\n'+copy.map(([t,s])=>time(t).slice(3,8)+'  '+s).join('\n\n')+'\n')
