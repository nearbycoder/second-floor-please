import test from 'node:test'
import assert from 'node:assert/strict'
import {ACT,EVENT} from '../source/sim.js'
import {climbTo,code,controls,ride} from './routes.mjs'

test('the Blood module has no imports and reports the museum geometry',async()=>{
  const mod=await WebAssembly.compile(code)
  assert.deepEqual(WebAssembly.Module.imports(mod),[])
  const l=await ride()
  assert.equal(l.count,61)
  assert.equal(l.shelves.length,12)
  assert.equal(l.dt,1/120)
  assert.equal(l.goal,258)
  assert.equal(l.can(-1),false)
  assert.equal(l.can(0),true)
  assert.equal(l.can(1),false)
  for(let i=0;i<1200;i++)l.step()
  assert.deepEqual([l.s.peak,l.s.y,l.s.jumps,l.s.clock],[0,0,0,0])
  assert.equal(l.step(41),0)
  for(let i=0;i<76;i++)l.step()
  assert.ok(l.s.event&EVENT.MISS)
  assert.equal(l.s.pending,-1)
})

for(const name of ['pointer','keys'])for(const express of [false,true]){
  test((express?'Express':'Regular')+' · '+name+' · ground to bell using only inputs',async()=>{
    const l=await ride(express),s=l.s,zones=new Set()
    let held=0,door=0,ding=0
    for(const {input,move} of controls(name)){
      const ev=l.step(...input)
      zones.add(s.zone)
      if(ev&EVENT.DOORS)door++
      if(ev&EVENT.DING)ding++
      if(move?.plate!=null){
        assert.ok([s.left,s.right].includes(move.plate),'missed plate '+move.plate+' from '+s.x+','+s.y)
        held++
      }
      assert.ok(Number.isFinite(s.y)&&s.y>=0&&Math.abs(s.x)<=l.edge)
    }
    assert.equal(door,1);assert.equal(ding,1)
    assert.equal(zones.size,9)
    assert.equal(held,name==='pointer'?46:47)
    assert.equal(s.jumps,name==='pointer'?43:44)
    assert.equal(s.y,l.goal);assert.equal(s.stage,2)
    assert.ok(s.clock>75&&s.clock<80)
    assert.equal(s.falls,0)
  })
}

test('the shot guide matches the actual free-flight arc',async()=>{
  const l=await ride()
  l.step(0)
  for(let i=0;i<84;i++)l.step(-1,ACT.DRAW,.33,1)
  const [x,y]=l.predict(60*l.dt)
  l.step(-1,ACT.FIRE)
  for(let i=0;i<59;i++)l.step()
  assert.ok(Math.abs(x-l.s.x)<.01)
  assert.ok(Math.abs(y-l.s.y)<.06)
})

test('an early upward tap buffers the next grip through launch',async()=>{
  const l=await ride()
  l.step(-2)
  for(let i=0;i<70;i++)l.step(-1,ACT.DRAW,0,1)
  l.step(-1,ACT.FIRE)
  l.step(-2)
  assert.equal(l.s.pending,-2)
  assert.equal(l.s.left,-1)
  for(let i=0;i<60;i++)l.step()
  assert.ok([l.s.left,l.s.right].includes(1))
  assert.equal(l.s.pending,-1)
})

test('save is an exact snapshot, with corrupt data rejected atomically',async()=>{
  const a=await ride(true),b=await ride()
  let i=0
  for(const {input} of controls('pointer')){
    a.step(...input)
    i++
    if(i===1600){
      assert.ok(b.restore(JSON.parse(JSON.stringify(a.snapshot()))))
      assert.deepEqual({...b.s},{...a.s})
    }else if(i>1600){
      b.step(...input)
      if(i%60===0)assert.deepEqual(b.snapshot(),a.snapshot())
    }
  }
  const original=b.snapshot()
  for(const bytes of [[],null,original.slice(1),original.map(()=>255),original.map(()=>-1)]){
    assert.equal(b.restore(bytes),false)
    assert.deepEqual(b.snapshot(),original)
  }
})

test('china is temporary and a deliberate peel cancels its countdown',async()=>{
  const l=await climbTo(16),s=l.s,stored=l.snapshot()
  assert.equal(s.china,16)
  l.step(-1,ACT.PEEL)
  for(let i=0;i<400;i++)l.step()
  assert.equal(s.smashed,0)
  assert.ok(l.restore(stored))
  let warning=0,shatter=0
  for(let i=1;i<=360;i++){
    const ev=l.step()
    if(ev&EVENT.LOOSE)warning=i
    if(ev&EVENT.CRASH)shatter=i
  }
  assert.ok(warning>210&&warning<220)
  assert.ok(shatter>=336&&shatter<=337)
  assert.equal(s.broken,16)
  assert.equal(l.can(16),false)
  assert.equal(s.smashed,1)
  for(let i=0;i<480;i++)l.step()
  assert.equal(s.broken,-1)
})

for(const express of [false,true])test((express?'Express':'Regular')+' · continuous drop and last-second rescue',async()=>{
  const l=await climbTo(47,express),s=l.s
  l.step(-1,ACT.PEEL)
  for(let i=0;i<1600&&s.y>20.27;i++)l.step(-1,0,0,1,-1)
  assert.ok(s.y>20&&s.y<20.28)
  assert.equal(s.falls,1)
  assert.equal(s.saves,0)
  assert.ok(s.drop>234)
  const save=l.snapshot()
  assert.ok(l.can(49))
  const ev=l.step(49)
  assert.ok(ev&EVENT.SAVE)
  assert.ok(s.last_drop>234)
  assert.equal(s.saves,1)
  assert.equal(s.drop,0)
  for(let i=0;i<120;i++)l.step()
  assert.ok(s.y>21.5)
  assert.ok(l.restore(save))
  for(let i=0;i<300;i++)l.step()
  assert.equal(s.y,0)
  assert.ok(s.worst>254)
  assert.equal(s.saves,0)
  assert.equal(s.falls,1)
  for(let i=0;i<310;i++)l.step(-1,0,0,1,1)
  assert.ok(s.x>-4)
})

test('moving plates expose the actual derivative of their paths',async()=>{
  const l=await ride()
  const eps=1e-5
  for(let i=0;i<l.count;i++)for(const time of [0,31.72,762.2]){
    const a=l.plate(i,time),b=l.plate(i,time+eps)
    assert.ok(Math.abs((b.x-a.x)/eps-a.vx)<.0001)
    assert.ok(Math.abs((b.y-a.y)/eps-a.vy)<.0001)
  }
})

test('all 42 unsteered throws predict the actual next plate before release',async()=>{
  const l=await ride()
  let prediction=null,checks=0
  assert.equal(l.hint(),-1)
  for(const {input,move} of controls('pointer')){
    if(input[1]===ACT.FIRE){
      const saved=l.snapshot()
      prediction=l.hint()
      assert.deepEqual(l.snapshot(),saved)
    }
    l.step(...input)
    if(move?.plate!=null&&prediction!=null){
      assert.equal(prediction,move.plate)
      prediction=null
      checks++
    }
  }
  assert.equal(checks,42)
  assert.equal(prediction,-1,'roof landing has no higher plate')
})
