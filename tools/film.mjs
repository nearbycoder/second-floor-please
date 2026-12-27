// Record the actual local player, four simulation ticks per film frame.
// Usage: node tools/film.mjs [out-directory]. Allow 4 GB for the rushes.
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {setup,driver} from './playback.mjs'
const env=await setup()
const dir=process.argv[2]||'build/footage'
const images=!process.env.REHEARSE
const width=+(process.env.FILM_WIDTH||1920),height=Math.round(width*9/16)
const take=process.env.TAKE||'all'
const shot=async(scene,move,frame,p,state)=>{
  const no=frame/4-1
  if(!no)await mkdir(join(dir,scene),{recursive:true})
  if(no%60===0)console.log(scene,no,'move',move,Math.round((await state()).y)+'m')
  const resumeAt=Number(process.env.RESUME_CLIMB||0)
  if(resumeAt&&(scene==='boarding'||(scene==='climb'&&no<resumeAt)))return
  if(images){
    const filename=join(dir,scene,String(no).padStart(4,'0')+'.jpg')
    await p.screenshot({type:'jpeg',quality:97,path:filename,timeout:18000})
  }
}
async function play(){
  const frames=[]
  const r=await driver(env,{width,height,device:'mouse',intro:true,record:async({scene,move,frame,p,state})=>{
    if(scene==='climb'&&take!=='all'&&take!=='ride')return
    if(scene==='boarding'&&take!=='all'&&take!=='ride')return
    await shot(scene,move,frame,p,state)
    const [x,y,vy,arm1,arm2,jumps,charge,shatter,drop]=await p.evaluate(()=>{
      const s=window.__museum.sim.s
      return [s.x,s.y,s.vy,s.left,s.right,s.jumps,s.charge,s.smashed,s.worst]
    })
    frames.push({scene,frame:frame/4-1,move,x,y,vy,arm1,arm2,jumps,charge,shatter,drop})
  }})
  // The film has a dedicated mix, captions and transport controls. Leave
  // the meter, gallery labels, indicators, timer and incident reports in shot.
  await r.p.addStyleTag({content:'.actions,#touch{visibility:hidden}'})
  await r.enter()
  for(let i=0;i<r.moves.length-2;i++)await r.perform(i)
  assert.ok((await r.state()).held.includes(47))
  r.cut('reversal')
  await r.advance(30)
  await r.draw(-14)
  await r.advance(82)
  await r.release()
  await r.advance(157)
  const edge=await r.state()
  assert.ok(!edge.stage&&edge.y<258&&edge.y>257)
  await r.p.keyboard.down('ArrowLeft')
  // Follow the open pipe down, then make one deliberately late grab.
  await r.advance(1219)
  await r.p.keyboard.up('ArrowLeft')
  console.log('Before rescue',await r.state())
  const prior=await r.state()
  assert.ok(prior.y>20&&prior.y<21)
  await r.tapPlate(49)
  await r.advance(504)
  assert.equal((await r.state()).saves,1)
  await r.p.close()
  await writeFile(join(dir,'ride.json'),JSON.stringify(frames))
}
async function pickups(){
  let frames=[]
  for(const [scene,end] of [['saurian',12],['tea',16]]){
    if(!['all','pickups',scene].includes(take))continue
    const r=await driver(env,{width,height,device:'mouse',intro:true,record:async({scene:section,move,frame,p,state})=>{
      if(section!==scene)return
      await shot(scene,move,frame,p,state)
      frames.push({scene,frame:frame/4-1,move,...await state()})
    }})
    await r.p.addStyleTag({content:'.actions,#touch{visibility:hidden}'})
    await r.enter()
    for(let i=0;i<end;i++)await r.perform(i)
    r.cut(scene)
    await r.perform(end)
    if(scene==='saurian'){
      await r.advance(74)
      await r.draw(30)
      await r.advance(284)
      await r.release()
      await r.advance(102)
      await r.tapPlate(13)
      await r.advance(100)
    }else{
      await r.advance(754)
      assert.equal(await r.p.evaluate(()=>__museum.sim.s.smashed),1)
    }
    await r.p.close()
  }
  await writeFile(join(dir,'inserts.json'),JSON.stringify(frames))
}
try{
  if(['all','ride','reversal'].includes(take))await play()
  if(!['ride','reversal'].includes(take))await pickups()
  assert.deepEqual(env.errors,[])
}finally{await env.close()}
