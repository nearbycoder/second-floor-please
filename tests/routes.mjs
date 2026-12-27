// Input recordings at 120 Hz. No positions, velocities, checkpoints or
// automatic pathfinding. Aim is measured clockwise from straight up.
import {readFileSync} from 'node:fs'
import {ACT,makeLift} from '../source/sim.js'

export const code=readFileSync(new URL('../site/play/lift.wasm',import.meta.url))
export const ride=async (express=false)=>{
  const lift=await makeLift(code)
  lift.init(express)
  return lift
}
export const route=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
export const unit=degrees=>[Math.sin(degrees*Math.PI/180),Math.cos(degrees*Math.PI/180)]
export function* controls(name){
  const keys=name==='keys'
  for(const move of route(name)){
    if(move.ring){yield {input:[-1,ACT.RING],move};return}
    if(move.aim!=null){
      for(let i=0;i<(move.rest??14);i++)yield {input:[]}
      for(let i=0;i<82;i++)yield {input:[-1,ACT.DRAW,...unit(move.aim)]}
      yield {input:[-1,ACT.FIRE,...unit(move.aim)]}
    }
    for(let i=0;i<move.fly;i++)yield {input:[-1,0,0,1,move.pump||0]}
    if(!move.goal)yield {input:[keys?-2:move.plate,0,...unit(move.heading||0)],move}
  }
}
export async function climbTo(plate,express=false){
  const lift=await ride(express)
  for(const {input,move} of controls('pointer')){
    lift.step(...input)
    if(move?.plate===plate)return lift
  }
  throw Error('Recording does not visit plate '+plate)
}
