import {makeTicket} from '../site/stream/ticket.js'

export const showClock=time=>Math.floor(time/60)+':'+(Math.floor(time)%60).toString().padStart(2,'0')+'.'+Math.floor(time%1*10)
export const metre=y=>Math.floor(y)+' m'

export function logbook(storage){
  const records=storage.read('records',{})
  function update(s){
    const route=s.express?'express':'regular'
    const r=records[route]||{high:0,drop:0,time:0,chain:0}
    const next={
      high:Math.max(s.peak,r.high),drop:Math.max(s.worst,r.drop),
      chain:Math.max(s.streak,r.chain),
      time:s.stage===2&&(!r.time||s.clock<r.time)?s.clock:r.time
    }
    if(Object.keys(next).some(k=>next[k]!==r[k])){
      records[route]=next
      storage.write('records',records)
    }
    return next
  }
  function stats(s){
    const r=update(s)
    const cells=[['High mark',s.peak.toFixed(1)+' m'],['Worst drop',s.worst.toFixed(1)+' m'],['Launches',s.jumps],['Falls',s.falls],['Saves',s.saves],['Best chain',s.streak]]
    const label=s.express?'Express':'All stops'
    return '<p class="label">'+label+' &nbsp; · &nbsp; '+showClock(s.clock)+'</p><dl class="stats">'+
      cells.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+
      '</dl><p class="record">Personal records &nbsp; · &nbsp; '+r.high.toFixed(1)+' m up &nbsp; · &nbsp; '+r.drop.toFixed(1)+' m down'+(r.time?'<br>Fastest finish &nbsp; · &nbsp; '+showClock(r.time):'')+'</p>'
  }
  return {update,stats}
}

export async function printTicket(s){
  const qr=new Image()
  qr.src='../stream/entry.png'
  return makeTicket({
    height:s.y,peak:s.peak,worst:s.worst,falls:s.falls,mode:s.stage===2?'won':'ride',
    receipt:(s.express?'Express':'All stops')+'  ·  '+showClock(s.clock)+'  ·  '+s.jumps+' launches'
  },qr)
}
