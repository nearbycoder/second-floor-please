// Cuts are integral frames at the original 30 fps. No game state or frame
// interpolation. A crop calls attention to the action in a few close shots.
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import './mix-film.mjs'

const dir=process.argv[2]||'build/footage',cards='build/cards'
const shots=[
  ['boarding',0,102],
  ['climb',0,169],
  ['climb',213,95,1440,215,207],
  ['climb',1075,39,1584,80,166],
  ['climb',1610,39,1584,74,166],
  ['climb',1340,75,1584,50,166],
  ['saurian',20,143,1328,270,208],
  ['tea',20,113,1216,375,350],
  ['tea',133,92],
  ['card',0,33],
  ['reversal',0,418],
  ['reversal',418,80,1024,450,399],
  ['outro',0,222]
]
const args=['-y','-loglevel','error','-stats','-filter_complex_threads','4']
const filters=[]
for(const [i,[scene,start,n,width,x,y]] of shots.entries()){
  const still=scene==='card'||scene==='outro'
  args.push('-threads','2','-framerate','30')
  if(still)args.push('-loop','1','-i',join(cards,scene+'.png'))
  else args.push('-start_number',String(start),'-i',join(dir,scene,'%04d.jpg'))
  const area=width?'crop='+width+':'+width*9/16+':'+x+':'+y+',':''
  filters.push('['+i+':v]trim=end_frame='+n+',setpts=PTS-STARTPTS,'+area+'scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p[s'+i+']')
}
assert.equal(shots.reduce((v,[,,n])=>v+n,0),1620)
filters.push(shots.map((_,i)=>'[s'+i+']').join('')+'concat=n='+shots.length+':v=1:a=0,fps=30[edit0]')
for(const [i,[plate,from,to]] of [['one',366,404],['two',405,443],['rise',444,518]].entries()){
  args.push('-threads','1','-i',join(cards,plate+'.png'))
  const xpos="-630*pow(max(0,1-(n-"+(from+1)+")/5),3)"
  filters.push("[edit"+i+"]["+(shots.length+i)+":v]overlay=x='"+xpos+"':y=0:enable='between(n,"+(from+1)+","+(to+1)+")'[edit"+(i+1)+"]")
}
filters.push('[edit3]fade=t=in:st=0:d=0.14,fade=t=out:st=53.2:d=0.8[film]')
function run(args){
  const r=spawnSync('ffmpeg',args,{stdio:'inherit'})
  if(r.status!==0)throw Error('Film export failed')
}
const settings=['-c:v','libx264','-threads','10','-preset','slow','-g','60','-profile:v','high','-level','4.1',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p','-r','30','-t','54']
const audio=['-c:a','aac','-ar','48000','-movflags','+faststart',
  '-metadata','title=Second Floor, Please — Official gameplay trailer','-metadata','artist=nearbycoder']
args.push('-i','build/film.wav','-filter_complex',filters.join(';'),'-map','[film]',...settings,
  '-b:v','5200k','-maxrate','9300k','-bufsize','16M','-passlogfile','build/museum')
run([...args,'-pass','1','-an','-f','null','-'])
run([...args,'-pass','2','-map',(shots.length+3)+':a',...audio,'-b:a','176k','site/media/trailer.mp4'])
run(['-y','-loglevel','error','-stats','-i','site/media/trailer.mp4','-i','build/film.wav',
  '-map','0:v','-map','1:a','-vf','scale=1280:720:flags=lanczos',...settings,
  '-crf','22','-maxrate','2350k','-bufsize','4000k',...audio,'-b:a','128k','site/media/trailer-small.mp4'])
