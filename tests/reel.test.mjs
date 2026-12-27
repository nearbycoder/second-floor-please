import test from 'node:test'
import assert from 'node:assert/strict'
import {incidentReel} from '../source/reel.js'
import {ACT,EVENT} from '../source/sim.js'
import {climbTo} from './routes.mjs'

test('replay wraps the rolling buffer, captures a 234 m save and leaves the live car alone',async()=>{
  const sim=await climbTo(47),reel=incidentReel(sim)
  const step=(...args)=>reel.record(sim.step(...args))
  for(let i=0;i<3804;i++)step()
  assert.equal(reel.length,0)
  step(-1,ACT.PEEL)
  while(sim.s.y>20.3)step(-1,0,0,1,-1)
  step(49)
  const rescued={...sim.s}
  assert.equal(rescued.saves,1)
  for(let i=0;i<3200;i++)step()
  const current=sim.snapshot()
  assert.ok(reel.saved)
  assert.ok(reel.length<17*120&&reel.length>1200)
  reel.seek(0)
  assert.ok(sim.screen.s.y>254)
  reel.play()
  let found=0
  while(reel.running){
    const {events}=reel.advance(.04)
    if(events&EVENT.SAVE)found++
  }
  assert.equal(found,1)
  reel.seek(reel.impact)
  assert.deepEqual({...sim.screen.s},rescued)
  reel.seek(-20);assert.equal(reel.frame,0)
  reel.seek(1e5);assert.equal(reel.frame,reel.length-1)
  reel.play()
  assert.equal(reel.frame,0)
  reel.pause()
  reel.advance(.05)
  assert.equal(reel.frame,0)
  sim.screen.load()
  assert.deepEqual({...sim.screen.s},{...sim.s})
  assert.deepEqual(sim.snapshot(),current)
  const previous=reel.drop
  step(-1,ACT.PEEL)
  for(let i=0;i<650;i++)step()
  assert.equal(reel.drop,previous)
  reel.reset()
  assert.equal(reel.length,0)
})
