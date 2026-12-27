import {Cab,Plate,Shelf} from './abi.js'

export const EVENT={LEFT:1,RIGHT:2,PEEL_L:4,PEEL_R:8,LAUNCH:16,LAND:32,CRASH:64,FALL:128,SAVE:256,FULL:512,DOORS:1024,DING:2048,BUMP:4096,MISS:8192,LOOSE:16384}
export const ACT={DRAW:1,FIRE:2,PEEL:4,CANCEL:8,RING:16}
export const ZONES=['Museum forecourt','Hall of the First Stair','Saurian Ballroom','Department of Breakables','Bureau of Mezzanines','Department of Punctuality','Gift Shop Bypass','The open shaft','Operators’ Gallery','Second floor']

// The JS side only reads fields. All gameplay decisions live in sim/*.blood.
export async function makeLift(bytes){
  if(!bytes){
    try{
      const response=await fetch('./lift.wasm')
      if(!response.ok)throw Error('HTTP '+response.status)
      bytes=await response.arrayBuffer()
    }catch(cause){throw Object.assign(Error('Lift download failed',{cause}),{code:'NETWORK'})}
  }
  if(!globalThis.WebAssembly)throw Error('WebAssembly is unavailable')
  if(!WebAssembly.validate(bytes))throw Object.assign(Error('Incomplete lift download'),{code:'NETWORK'})
  const {instance}=await WebAssembly.instantiate(bytes,{})
  const e=instance.exports
  e.__wasm_call_ctors?.()
  const base=e.blood_alloc(Cab.bytes,16)
  const scratch=e.blood_alloc(Math.max(Plate.bytes,Shelf.bytes),16)
  const monitor=e.blood_alloc(Cab.bytes,16)
  if(!base||!scratch||!monitor)throw Error('Could not allocate lift memory.')
  const view=new DataView(e.memory.buffer)
  function reader(schema,address){
    const record={}
    for (const [name,[offset,fn]] of Object.entries(schema.fields)){
      Object.defineProperty(record,name,{get:()=>view[fn](address+offset,true),enumerable:true})
    }
    return record
  }
  const s=reader(Cab,base), p=reader(Plate,scratch), ledge=reader(Shelf,scratch)
  const shelves=Array.from({length:e.lift_shelf_count()},(_,i)=>{e.lift_shelf(scratch,i);return {...ledge}})
  const count=e.lift_plate_count()
  const bytesOfState=new Uint8Array(e.memory.buffer,base,Cab.bytes)
  e.lift_init(base,0)
  const screenBytes=new Uint8Array(e.memory.buffer,monitor,Cab.bytes)
  function readOnly(address,s){
    return {
      s,count,shelves,radius:e.lift_radius(),reach:e.lift_reach(),edge:e.lift_edge(),goal:e.lift_goal(),dt:e.lift_dt(),
      foot(ledge){return e.lift_foot(+(ledge.y===e.lift_goal()))},
      plate(i,time=s.time){e.lift_plate(scratch,i,time);return {...p}},
      read(i,out,time=s.time){e.lift_plate(scratch,i,time);out.x=p.x;out.y=p.y;out.vx=p.vx;out.vy=p.vy;return out},
      can(i){return !!e.lift_can_grip(address,i)},
      target(x=0,y=1){return e.lift_target(address,x,y)},
      hint(){return e.lift_hint(address)},
      predict(t){return [e.lift_predict(address,t,0),e.lift_predict(address,t,1)]}
    }
  }
  screenBytes.set(bytesOfState)
  return {
    ...readOnly(base,s),
    screen:{...readOnly(monitor,reader(Cab,monitor)),load(frame=bytesOfState){screenBytes.set(frame)}},
    stride:Cab.bytes,
    writeFrame(buffer,offset){buffer.set(bytesOfState,offset)},
    init(express=false){e.lift_init(base,+express)},
    step(request=-1,flags=0,dx=0,dy=1,pump=0){return e.lift_step(base,request,flags,dx,dy,pump)},
    snapshot(){return Array.from(bytesOfState)},
    restore(data){
      if(!Array.isArray(data)||data.length!==Cab.bytes||data.some(n=>!Number.isInteger(n)||n<0||n>255))return false
      const old=bytesOfState.slice()
      bytesOfState.set(data)
      const ok=Object.values(s).every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)
        &&[s.left,s.right,s.china,s.broken,s.last].every(n=>n>=-1&&n<count)
        &&s.pending>=-2&&s.pending<count&&s.ground>=-1&&s.ground<shelves.length
        &&s.newest>=0&&s.newest<=2&&s.stage>=0&&s.stage<=2&&s.zone>=0&&s.zone<ZONES.length
        &&s.express>=0&&s.express<=1&&s.charge>=0&&s.charge<=1&&Math.abs(s.x)<=e.lift_edge()&&s.y>=0&&s.y<e.lift_goal()+20
      if(!ok)bytesOfState.set(old)
      return ok
    }
  }
}
