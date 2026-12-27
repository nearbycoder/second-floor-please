// Produce full-size, authentic gallery art using the same input recording.
import {mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {setup,driver} from './playback.mjs'
const env=await setup()
const wanted={2:'ground',247:'stair',529:'saurian',835:'china',1090:'bureau',1418:'clock',1618:'shop',1819:'shaft'}
await mkdir('site/media/stills',{recursive:true})
await mkdir('build/stills',{recursive:true})
try{
  const r=await driver(env,{width:1920,height:1080,intro:true,record:async({scene,frame,p})=>{
    const id=wanted[frame/4-1]
    if(!id||scene!=='climb')return
    const file=id==='saurian'?'site/media/gameplay.png':'build/stills/'+id+'.png'
    await p.screenshot({path:file})
    execFileSync('magick',[file,'-resize','1440x810','-quality','88','site/media/stills/'+id+'.webp'])
    console.log(id,file)
  }})
  await r.p.addStyleTag({content:'.actions,#touch{visibility:hidden}'})
  await r.enter()
  for(let i=0;i<39;i++)await r.perform(i)
}finally{await env.close()}
