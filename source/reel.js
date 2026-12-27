import {EVENT} from './sim.js'

// Keep the last 17 seconds at the full 120 Hz. At terminal speed the longest
// possible drop is under 12 seconds. Two fixed buffers fit in about 1 MiB.
// Only the display copy is ever changed by playback or scrubbing.
export function incidentReel(sim){
  const rate=Math.round(1/sim.dt),capacity=17*rate,stride=sim.stride
  const loop=new Uint8Array(capacity*stride),best=new Uint8Array(loop.length)
  const {s}=sim
  let tick=0,from=0,impact=0,length=0,drop=0,saved=false,cursor=0,running=false
  function reset(){
    tick=from=impact=length=drop=cursor=0
    running=saved=false
  }
  function record(ev){
    const pos=tick%capacity
    sim.writeFrame(loop,pos*stride)
    tick++
    if(ev&EVENT.FALL)from=Math.max(0,tick-2*rate)
    if((ev&(EVENT.LAND|EVENT.SAVE))&&s.last_drop>drop&&s.last_drop>=5){
      const count=Math.min(capacity-rate,tick-from)
      // A ride reloaded just above the ground may have only a fragment.
      if(count<rate/3)return
      const start=(tick-count)%capacity
      const a=Math.min(count,capacity-start)
      best.set(loop.subarray(start*stride,(start+a)*stride))
      if(a<count)best.set(loop.subarray(0,(count-a)*stride),a*stride)
      drop=s.last_drop
      saved=!!(ev&EVENT.SAVE)
      impact=count-1
      length=count
    }else if(length&&length<=impact+rate){
      sim.writeFrame(best,length*stride)
      length++
    }
  }
  function seek(frame){
    if(!length)return
    cursor=Math.max(0,Math.min(length-1,Math.round(frame)))
    sim.screen.load(best.subarray(cursor*stride,(cursor+1)*stride))
  }
  function play(){
    if(cursor>=length-1)seek(0)
    running=!!length
  }
  function advance(dt){
    if(!running)return {dt:0,events:0}
    const part=Math.abs(impact-cursor)/rate
    const step=dt*rate*(.44+.56*Math.min(1,Math.max(0,(part-.43)/.7)))
    const last=cursor
    cursor=Math.min(length-1,cursor+step)
    let events=0
    for(let i=Math.floor(last)+1;i<=Math.floor(cursor);i++){
      sim.screen.load(best.subarray(i*stride,(i+1)*stride))
      events|=sim.screen.s.event
    }
    if(cursor>=length-1)running=false
    return {dt:(cursor-last)/rate,events}
  }
  return {record,reset,seek,play,advance,pause(){running=false},
    get running(){return running},get frame(){return Math.floor(cursor)},get length(){return length},
    get saved(){return saved},get drop(){return drop},get impact(){return impact}}
}
