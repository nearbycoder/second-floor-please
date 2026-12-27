import * as T from 'three'
import {Sculpture,PI,TAU,vec,rng,group,lettering,glow} from './atelier.js'

// Bend a sculpture onto the cylinder. The arc coordinate is the same one
// used by Blood, so even the ends of a six-metre clock line up with its pins.
export function curve(b,R,depth){
  const p=b.positions,n=b.normals,base=R+depth
  for(let i=0;i<p.length;i+=3){
    const a=p[i]/R,r=base+p[i+2],c=Math.cos(a),s=Math.sin(a)
    p[i]=s*r;p[i+2]=c*r-base
    const normal=n[i]
    n[i]=c*normal+s*n[i+2];n[i+2]=c*n[i+2]-s*normal
  }
  return b
}
export function rope(b,paint,a,t,r=.036,sag=.3,n=12){
  let prev=a
  for(let i=1;i<=n;i++){
    const u=i/n
    const c=a.map((x,k)=>x*(1-u)+t[k]*u)
    c[1]-=sag*4*u*(1-u)
    b.rod(paint,prev,c,r,r,7)
    prev=c
  }
}
export function ropeBarrier(b,x,y,z,count=3,step=.95){
  for(let j=0;j<count;j++){
    const a=x+j*step
    b.cyl('brass',a,y+.046,z,.104,.169,.085,undefined,12)
    b.cyl('gold',a,y+.39,z,.028,.041,.67,undefined,9)
    b.ball('gold',a,y+.758,z,.089,.096,.089,null,10)
    if(j)rope(b,'wine',[a-step,y+.661,z],[a,y+.661,z],.039,.21,8)
  }
}
export function flowerpot(b,x,y,z,scale=1){
  const random=rng(16)
  b.at(x,y,z,null,()=>{
    b.cyl('copper',0,.38,0,.349,.238,.698,undefined,12)
    b.cyl('brass',0,.723,0,.375,.374,.071,undefined,12)
    b.cyl('wood',0,.762,0,.315,.321,.02,undefined,12)
    b.cyl('brass',0,.062,0,.276,.291,.079,undefined,12)
    b.cyl('wood',0,1,0,.035,.069,.721,undefined,8)
    for(let i=0;i<34;i++){
      const a=i*2.4,t=random(),q=.396*(1-.41*t)
      b.ball(['#143832','#225747','#356a4e','#498056'][i%4],q*Math.cos(a),1.21+t*.727,q*Math.sin(a),.213,.297,.199,[0,-a,.28],7)
    }
    b.ball('#305d46',0,1.841,0,.347,.451,.375,undefined,10)
  },[scale,scale,scale])
}

export function makePigeon(parent,scale=1,tinyHat=false){
  const g=group(parent)
  const b=new Sculpture()
  b.ball(['#6b7f91',.8,.045],0,.261,0,.206,.201,.352,[.23,0,0])
  b.ball('#9fabb6',0,.232,.053,.175,.161,.317)
  b.ball('copper',0,.402,.211,.148,.19,.153)
  b.ball(['#4a3e66',.36,.29],0,.482,.238,.135,.103,.13)
  b.ball('#465c71',0,.553,.246,.153,.148,.158)
  b.rod('brass',[0,.54,.348],[0,.515,.518],.059,.002,7)
  b.rod('silk',[0,.552,.354],[0,.559,.424],.035,.014,7)
  for(const sign of [-1,1]){
    b.ball('orange',sign*.116,.584,.327,.044)
    b.ball('coal',sign*.128,.59,.334,.028)
    b.ball('silk',sign*.139,.601,.343,.009)
    b.rod('rubber',[sign*.073,.155,0],[sign*.073,.021,0],.016)
    b.rod('rubber',[sign*.073,.019,0],[sign*.097,.018,.099],.016,.01,6)
    b.rod('rubber',[sign*.073,.019,0],[sign*.032,.018,.078],.016,.01,6)
    b.ball('#40546a',sign*.061,.388,-.316,.104,.048,.265,[.24,.1*sign,0],9)
  }
  if(tinyHat){
    b.cyl('wine',0,.724,.248,.119,.136,.1,[0,0,-.18])
    b.cyl('gold',0,.692,.248,.132,.143,.017,[0,0,-.18])
    b.ball('coal',0,.687,.352,.119,.01,.106)
  }
  b.make(g)
  const wings=[-1,1].map(sign=>{
    const wing=group(g,sign*.154,.353,.055)
    const b=new Sculpture()
    b.ball('#687e93',sign*.093,0,-.107,.139,.054,.23,[0,-.35*sign,0])
    for(let i=0;i<5;i++)b.ball(i%2?'#384965':'#516982',sign*(.24+i*.046),0,-.315+i*.054,.064,.028,.225,[0,-sign*(.57+i*.157),0],8)
    b.make(wing)
    return wing
  })
  g.scale.setScalar(scale)
  function pose(t,air){
    const flapping=Math.sin(t*24)
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1
      wings[i].rotation.set(air?.1:.35,air?0:sign*1.14,(air?.15+flapping*.976:-1.22)*sign,'YZX')
    }
    g.rotation.x=air?-.15:.07*Math.sin(6*t)+.018
  }
  return {g,pose}
}
export function gear(radius,teeth=16,hue='brass',inner='bronze'){
  const b=new Sculpture()
  const r=radius
  b.ring(inner,0,0,-.039,r*.863,r*.105,undefined,teeth*2)
  b.ring(hue,0,0,.013,r*.832,r*.044,undefined,teeth*2)
  b.disc('bronze',0,0,0,r*.222,.175)
  b.disc(hue,0,0,.094,r*.151,.123,10)
  for(let i=0;i<teeth;i++){
    const a=i*TAU/teeth
    b.at(0,0,0,[0,0,a],()=>{
      b.box(hue,0,r*.962,-.023,r*2.31/teeth,r*.195,.144)
      if(i%Math.max(1,Math.floor(teeth/6))===0)b.box(inner,0,r*.485,0,r*.128,r*.7,.118)
    })
  }
  return b
}
export function enamel(parent,text,w,h,sub='',tone='#16363d',ink='#ffdfa3',pixels=512){
  const b=new Sculpture()
  b.box('bronze',0,0,-.07,w+.125,h+.125,.164,.04)
  b.box('gold',0,0,.008,w+.083,h+.083,.034,.015)
  b.make(parent,0,0,0,false)
  return lettering(parent,0,0,.029,w,h,tone,(ctx,W,H)=>{
    ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineWidth=H*.014
    ctx.strokeRect(H*.071,H*.068,W-H*.142,H*.864)
    ctx.font='700 '+(H*(sub?.378:.517))+'px Barlow,sans-serif'
    ctx.fillText(text,W*.5,H*(sub?.372:.481),W-H*.354)
    if(sub){ctx.font='500 '+H*.192+'px DM,sans-serif';ctx.fillText(sub,W*.5,H*.715,W-H*.31)}
  },pixels)
}
export function pointLight(parent,x,y,z,r=.62){
  const b=new Sculpture()
  b.cyl('bronze',x,y+.225,z,.064,.236,.103)
  b.cyl('light',x,y,z,.177,.122,.333,undefined,8)
  b.cyl('brass',x,y-.191,z,.165,.051,.099)
  b.ball('gold',x,y+.281,z,.059)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    b.rod('bronze',[x+.182*Math.cos(a),y+.18,z+.182*Math.sin(a)],[x+.128*Math.cos(a),y-.147,z+.128*Math.sin(a)],.018,.018,6)
  }
  b.make(parent)
  glow(parent,'#ffc46c',r*2,x,y,z+.16,.59)
}

// Dark contact ovals give small objects weight even in the mobile renderer.
let oval
export function shadow(parent,x,y,z,w,h,opacity=.55,wall=false){
  if(!oval){
    const c=document.createElement('canvas');c.width=c.height=96
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#fff');g.addColorStop(.44,'#ffffffbb');g.addColorStop(.75,'#ffffff38');g.addColorStop(1,'#ffffff00')
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
    oval=new T.CanvasTexture(c)
  }
  const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:oval,color:'#210e14',transparent:true,opacity,depthWrite:false,toneMapped:false}))
  q.position.set(x,y,z);q.rotation.x=wall?0:-PI/2;parent.add(q)
  return q
}
export function banner(g,h,print='Ⅱ',paint='wine'){
  const b=new Sculpture()
  b.rod('gold',[-.91,0,0],[.91,0,0],.046)
  b.ball('brass',-.98,0,0,.091);b.ball('brass',.98,0,0,.091)
  b.shape(paint,[[-.704,-.041],[.704,-.041],[.704,-h+.58],[0,-h],[-.704,-h+.58]],.034,0,0,0,null,0)
  for(const s of [-1,1]){
    b.box('brass',s*.601,-h*.5+.21,.04,.026,h-.51,.02)
    b.rod('gold',[s*.614,-h+.654,.046],[0,-h+.156,.046],.02)
    b.box('gold',s*.368,-.102,.036,.117,.213,.076)
  }
  b.make(g)
  lettering(g,0,-h*.45,.055,1.19,Math.min(h*.624,1.61),null,(ctx,w,h)=>{
    ctx.fillStyle='#ffda89'
    ctx.font='900 '+h*.41+'px Fraunces,serif';ctx.fillText(print,w*.5,h*.501,w*.875)
    for(const y of [.113,.882]){
      ctx.fillRect(w*.16,h*y,w*.68,h*.01)
      ctx.fillRect(w*.318,h*(y===.113?.153:.842),w*.364,h*.015)
    }
  },256)
}
