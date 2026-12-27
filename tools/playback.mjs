// A deterministic browser clock for input testing and trailer capture.
// Only the animation callback times are controlled. The production app
// handles every gesture, integrates its own WASM, and renders its own frames.
import {chromium} from 'playwright'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
import {serve} from './serve.mjs'
import {route,unit} from '../tests/routes.mjs'
import assert from 'node:assert/strict'

export async function setup(baseURL=process.env.MUSEUM_URL){
  const server=baseURL?null:serve(0)
  if(server)await once(server,'listening')
  const base=baseURL||'http://127.0.0.1:'+server.address().port+'/second-floor-please/'
  const native=process.env.MUSEUM_GPU??(existsSync('/dev/dri/renderD128')?'1':'0')
  const args=native==='1'?['--enable-gpu','--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']
  const browser=await chromium.launch({args})
  const errors=[]
  browser.on('disconnected',()=>server?.close())
  async function page(width,height,touch=false){
    const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    p.setDefaultTimeout(30000)
    return p
  }
  return {base,browser,page,errors,async close(){await browser.close();server?.close()}}
}

export async function driver(env,{device='mouse',width=1280,height=720,express=false,intro=false,captions=false,tips=false,record=null}={}){
  const touch=device==='touch',keys=device==='keys',pad=device==='pad',direct=!pad&&!keys
  const p=await env.page(width,height,touch)
  const touchSession=touch?await p.context().newCDPSession(p):null
  const finger=(type,x,y)=>touchSession.send('Input.dispatchTouchEvent',{
    type,touchPoints:x==null?[]:[{x,y,radiusX:4,radiusY:4,force:.65,id:1}]
  })
  await p.addInitScript(opts=>{
    let queue=[],stamp=0
    window.requestAnimationFrame=fn=>queue.push(fn)
    window.frameTicks=ticks=>{
      stamp+=ticks*1000/120
      const pending=queue
      queue=[]
      for(const f of pending)f(stamp)
    }
    const buttons=Array.from({length:17},()=>({value:0,pressed:false}))
    const virtual={mapping:'standard',index:0,buttons,axes:[0,0,0,0],connected:true}
    if(opts.pad){
      Object.defineProperty(navigator,'getGamepads',{value:()=>[virtual]})
      window.padControl=({i,on})=>{
        if(i==='stick')virtual.axes=[on[0],-on[1],0,0]
        else {buttons[i].pressed=on;buttons[i].value=+on}
      }
    }
    localStorage.setItem('sfp.1.options',JSON.stringify({mute:true,subtitles:opts.captions,tips:opts.tips}))
  },{pad,captions,tips})
  const open=async()=>{
    await p.goto(env.base+'play/')
    await p.waitForFunction(()=>!document.getElementById('start').hidden,undefined,{polling:50})
    await p.evaluate(()=>{frameTicks(4);frameTicks(4)})
  }
  await open()
  let frame=0,scene='menu',move=0
  const local=await p.evaluate(()=>!!window.__museum)
  if(direct)assert.ok(local,'Direct playback needs local read-only screen coordinates')
  const state=()=>p.evaluate(()=>{
    const game=window.__museum
    if(!game)return {y:parseInt(document.getElementById('metres').textContent)}
    const s=game.sim.s
    return {mode:game.app.mode,x:s.x,y:s.y,vy:s.vy,t:s.time,stage:s.stage,jumps:s.jumps,charge:s.charge,held:[s.left,s.right],pending:s.pending,worst:s.worst,saves:s.saves}
  })
  const advance=async(n=1)=>{
    while(n>0){
      const step=Math.min(record?4-frame%4:11,n)
      await p.evaluate(t=>frameTicks(t),step)
      n-=step;frame+=step
      if(record&&frame%4===0)await record({p,frame,scene,move,state})
    }
  }
  const button=async selector=>{
    const box=await p.locator(selector).boundingBox()
    assert.ok(box,'missing button '+selector)
    const x=box.x+box.width/2,y=box.y+box.height/2
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
  }
  const setPad=(i,on)=>p.evaluate(({i,on})=>padControl({i,on}),{i,on})
  const tapPad=async i=>{
    await setPad(i,true)
    await advance(2)
    await setPad(i,false)
    await advance(1)
  }
  const enter=async()=>{
    if(express){
      if(pad){
        for(let i=0;i<4;i++)await tapPad(13)
        await tapPad(0);await tapPad(13);await tapPad(0)
      }else if(keys){
        for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown')
        await p.keyboard.press('Enter')
        await p.keyboard.press('ArrowDown')
        await p.keyboard.press('ArrowDown')
        await p.keyboard.press('Enter')
      }else{await button('#express');await button('#choices .primary')}
    }else if(pad)await tapPad(0)
    else if(keys)await p.keyboard.press('Enter')
    else await button('#go')
    scene='boarding'
    if(intro)await advance(410)
    else{
      await advance(4)
      if(pad)await tapPad(0)
      else if(keys)await p.keyboard.press('Space')
      else if(touch)await p.touchscreen.tap(width/2,height/2)
      else await p.mouse.click(width/2,height/2)
    }
    // Let the first frame render without spending a physics tick.
    await p.evaluate(()=>frameTicks(.00001))
    assert.equal(await p.locator('#hud').isVisible(),true)
    if(local)assert.equal(await p.evaluate(()=>!!__museum.sim.s.express),express)
    scene='climb';frame=0
  }
  const point=async id=>p.evaluate(id=>{
    const {view,sim}=window.__museum
    const pin=view.plates[id]
    return {x:pin.screen?.x,y:pin.screen?.y,inReach:sim.can(id),visible:pin.holder.visible}
  },id)
  const tapPlate=async id=>{
    const {x,y,inReach,visible}=await point(id)
    assert.ok(visible&&inReach,'plate '+id+' is out of reach')
    assert.ok(x>=0&&x<width&&y>=0&&y<height,'plate '+id+' is offscreen')
    assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'world','UI covered plate '+id)
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
  }
  const draw=async angle=>{
    const origin=await p.evaluate(()=>{
      const {view}=window.__museum
      for(const u of [.5,.42,.58,.31,.69,.462,.54]){
        for(const v of [.7,.62,.57,.52,.49,.78]){
          const x=Math.round(innerWidth*u),y=Math.round(innerHeight*v)
          if(view.hit(x,y,1.2)<0&&document.elementFromPoint(x,y)?.id==='world')return [x,y]
        }
      }
    })
    assert.ok(origin,'no clear drag origin')
    const [x,y]=origin,[dx,dy]=unit(angle),r=Math.min(195,y*.91,Math.min(x,width-x)*1.28)
    if(touch){
      await finger('touchStart',x,y)
      await finger('touchMove',x+dx*r,y-dy*r)
    }else{
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+dx*r,y-dy*r)
    }
  }
  const release=()=>touch?finger('touchEnd'):p.mouse.up()
  const arrows=async (angle,down)=>{
    if(pad)return setPad('stick',down?unit(angle):[0,0])
    const codes=[]
    if(angle!==0)codes.push(angle<0?'ArrowLeft':'ArrowRight')
    if(Math.abs(angle)<90)codes.push('ArrowUp')
    for(const code of codes)await p.keyboard[down?'down':'up'](code)
  }
  const moves=route(direct?'pointer':'keys')
  async function perform(i){
    const a=moves[i]
    move=i
    if(a.ring){
      scene='ceremony'
      await advance(captions?1460:100)
      for(let j=0;j<60&&!await p.locator("#ring").isVisible();j++)await advance(45)
      assert.equal(await p.locator('#ring').isVisible(),true)
      if(keys)await p.keyboard.press('Space')
      else if(pad)await tapPad(0)
      else await button('#ring')
      await advance(2)
      if(local)assert.equal((await state()).stage,2,'bell must ring on first input')
      await advance(932)
      assert.equal(await p.locator('#heading').textContent(),'Second floor')
      return
    }
    if(a.aim!=null){
      const rest=a.rest??14
      if(direct){
        await advance(rest)
        await draw(a.aim)
      }else{
        // Hold for 13 ticks to cross the tap/hold threshold. Add an
        // arrow only while winding, so the car does not steer on the sill.
        await advance(rest-13)
        if(keys)await p.keyboard.down('Space')
        else await setPad(0,true)
        await advance(13)
        await arrows(a.aim,true)
      }
      await advance(82)
      if(direct)await release()
      else{
        if(keys)await p.keyboard.up('Space')
        else await setPad(0,false)
        await arrows(a.aim,false)
      }
      await advance(1)
    }
    if(a.pump)await arrows(a.pump*90,true)
    const pair=i>0&&a.aim==null
    if(pad&&pair){
      await advance(a.fly-1)
      await setPad(0,true)
      await advance(1)
    }else await advance(a.fly)
    if(a.pump)await arrows(a.pump*90,false)
    if(a.goal){
      const s=await state()
      assert.equal(s.y,258)
      if(local)assert.equal(s.stage,1)
      return
    }
    if(direct)await tapPlate(a.plate)
    else if(keys){
      if(a.heading)await arrows(a.heading,true)
      await p.keyboard.press('Space')
      if(a.heading)await arrows(a.heading,false)
    }else{
      if(a.heading)await arrows(a.heading,true)
      await setPad(0,!pair)
    }
    await advance(1)
    if(pad){
      await setPad(0,false)
      if(a.heading)await arrows(a.heading,false)
    }
    if(local){
      const s=await state()
      assert.ok(s.held.includes(a.plate),'expected grip '+a.plate+' at step '+i+' but held '+s.held)
    }
  }
  return {p,local,state,advance,button,point,enter,perform,tapPad,setPad,draw,release,tapPlate,arrows,moves,
    cut(name){scene=name;frame=0},get frame(){return frame},get move(){return move}}
}
