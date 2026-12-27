import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {driver,setup} from './playback.mjs'

const env=await setup()
const log=(...args)=>console.log('✓',...args)
const ticket=async r=>{
  const event=r.p.waitForEvent('download')
  await r.button('#choices .ticket')
  const artifact=await event
  const data=await readFile(await artifact.path())
  assert.equal(data.toString('ascii',1,4),'PNG')
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[1080,1350])
  await artifact.delete()
}
async function full(device,width,height,express){
  const d=await driver(env,{device,width,height,express,intro:express,captions:true,tips:true})
  try{
    await d.enter()
    for(let i=0;i<d.moves.length;i++)await d.perform(i)
    const stats=await d.p.locator('#details').innerText()
    assert.match(stats,/Launches\s+(43|44)/i)
    assert.match(stats,express?/Express/i:/All stops/i)
    assert.equal(await d.p.evaluate(()=>localStorage.getItem('sfp.1.ride')),null)
    await ticket(d)
    log(device,width+'×'+height,express?'Express':'regular','· bell, ending and PNG ticket')
  }finally{await d.p.close()}
}
async function resume(){
  const r=await driver(env,{device:'mouse',width:1120,height:720})
  const {p}=r
  try{
    await r.enter()
    for(let i=0;i<=10;i++)await r.perform(i)
    await r.advance(30)
    await r.button('#pause')
    const saved=await r.state()
    assert.equal(saved.mode,'paused')
    await r.advance(90)
    assert.deepEqual(await r.state(),saved)
    await ticket(r)
    await p.reload()
    await p.waitForFunction(()=>!document.getElementById('start').hidden,undefined,{polling:50})
    assert.match(await p.locator('#go').innerText(),/Resume/i)
    await r.advance(8)
    await r.button('#go')
    await p.evaluate(()=>frameTicks(.00001))
    assert.deepEqual(await r.state(),{...saved,mode:'playing'})
    await p.keyboard.press('Escape')
    await r.button('#choices button:nth-child(5)')
    assert.match(await p.locator('#heading').innerText(),/Return to ground/)
    await r.button('#choices button:first-child')
    assert.deepEqual(await r.state(),saved)
    await r.button('#choices button:nth-child(5)')
    await r.button('#choices .primary')
    await r.advance(5)
    await p.keyboard.press('Space')
    const next=await r.state()
    assert.equal(next.y,0)
    assert.equal(next.jumps,0)
    assert.ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('sfp.1.records'))).regular.high>45)
    log('Exact resume on a moving grip, pause, record retention and confirmed restart')
  }finally{await p.close()}
}
async function save(){
  const r=await driver(env,{device:'mouse',width:1366,height:768})
  try{
    await r.enter()
    for(let i=0;i<r.moves.length-2;i++)await r.perform(i)
    await r.p.mouse.click(707,398,{button:'right'})
    await r.advance(1)
    await r.p.keyboard.down('ArrowLeft')
    await r.advance(1249)
    await r.p.keyboard.up('ArrowLeft')
    await r.tapPlate(49)
    await r.advance(55)
    const s=await r.state()
    assert.equal(s.saves,1)
    assert.ok(s.worst>234&&s.held.includes(49))
    assert.match(await r.p.locator('#incident').innerText(),/234/)
    await r.button('#pause')
    const before=await r.p.evaluate(()=>[__museum.sim.snapshot(),localStorage.getItem('sfp.1.ride')])
    await r.button('.replayChoice')
    await r.advance(48)
    assert.ok(await r.p.evaluate(()=>__museum.sim.screen.s.y>245))
    await r.p.keyboard.press('Space')
    await r.advance(24)
    const paused=Number(await r.p.inputValue('#filmFrame'))
    await r.advance(36)
    assert.equal(Number(await r.p.inputValue('#filmFrame')),paused)
    await r.p.keyboard.press('ArrowRight')
    await r.advance(3)
    assert.equal(Number(await r.p.inputValue('#filmFrame')),paused+30)
    await r.button('#roll')
    await r.advance(1920)
    assert.match(await r.p.locator('#roll').innerText(),/again/i)
    await r.button('#return')
    await r.advance(2)
    assert.deepEqual(await r.p.evaluate(()=>[__museum.sim.snapshot(),localStorage.getItem('sfp.1.ride')]),before)
    assert.equal((await r.state()).mode,'paused')
    log('West pipe · caught after '+s.worst.toFixed(1)+' m, scrubbed and replayed without touching the save')
  }finally{await r.p.close()}
}
try{
  const local=!process.env.MUSEUM_URL
  for(const express of [false,true]){
    await full('keys',1200,680,express)
    await full('pad',1120,630,express)
    if(local){
      await full('mouse',1280,720,express)
      await full('touch',390,844,express)
      await full('touch',812,375,express)
    }
  }
  if(local){await resume();await save()}
  assert.deepEqual(env.errors,[])
}finally{
  await env.close()
}
